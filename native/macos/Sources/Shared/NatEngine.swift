import Foundation

struct FlowKey: Hashable {
    var proto: UInt8
    var af: UInt8
    var src: Data
    var srcPort: UInt16
    var dst: Data
    var dstPort: UInt16
}

struct TelemetryInterval {
    var usbRttP50Ms: Double?
    var usbRttP95Ms: Double?
    var usbRttMaxMs: Double?
    var udpTxPkts: UInt32 = 0
    var udpRxPkts: UInt32 = 0
    var udpRxJitterMaxMs: Double = 0
    var udpFlows: Int = 0
    var tcpTxBytes: UInt64 = 0
    var tcpRxBytes: UInt64 = 0
    var tcpFlows: Int = 0
    var phoneUdpRt: UInt32 = 0
    var phoneUdpBulk: UInt32 = 0
    var phoneUdpDrop: UInt32 = 0
    var phoneUdpRtDrop: UInt32?
    var phoneUdpTxDrop: UInt32?

    var phoneFields: [String: UInt32]? {
        guard hasPhoneTelemetry else { return nil }
        var fields = ["udpRt": phoneUdpRt, "udpBulk": phoneUdpBulk, "udpDrop": phoneUdpDrop,
                      "writerWaitMaxMs": phoneWriterWaitMaxMs, "usbWriteMaxMs": phoneUsbWriteMaxMs]
        fields["udpRtDrop"] = phoneUdpRtDrop
        fields["udpTxDrop"] = phoneUdpTxDrop
        return fields
    }
    var phoneWriterWaitMaxMs: UInt32 = 0
    var phoneUsbWriteMaxMs: UInt32 = 0
    var hasPhoneTelemetry: Bool = false
}

private struct Effects {
    var frames: [(UInt8, UInt32, [UInt8], RelayPriority)] = []
    var packets: [(UInt8, [UInt8])] = []
    var dnsConfig: (carrier: String, servers: [String])? = nil
}

final class Flow {
    let id: UInt32
    let key: FlowKey
    let udp: Bool
    var mss: UInt16
    var peerScale: UInt8 = 0
    var clientNext: UInt32 = 0
    var ourIsn: UInt32 = 0
    var sndUna: UInt32 = 0
    var sndNxt: UInt32 = 0
    var peerWindow: UInt32 = 65535
    var sendBuf: ArraySlice<UInt8> = []
    var finSent = false
    // nil when the phone uses the legacy wire format.
    var uploadCredit: UInt32?
    var uploadCapacity: UInt32 = 0
    var receiveScale: UInt8 = 0
    var clientFin = false
    var serverFin = false
    var synAckSent = false
    var opening = false
    var lastActive = Date()
    var stalledSince: Date? = nil
    var udpPriority: UdpPriority?
    // Inbound UDP inter-arrival tracking for gaming jitter telemetry.
    var lastUdpRxNs: UInt64 = 0
    var prevUdpInterArrivalMs: Double? = nil

    init(id: UInt32, key: FlowKey, udp: Bool, mss: UInt16) {
        self.id = id
        self.key = key
        self.udp = udp
        self.mss = mss
    }
}

struct RollingRtt {
    private var points: [(time: UInt64, ms: Double)] = []

    mutating func record(sent: UInt64, now: UInt64) {
        guard now >= sent, now - sent < 5_000_000_000 else { return }
        points.removeAll { now - $0.time >= 5_000_000_000 }
        points.append((now, Double(now - sent) / 1_000_000))
    }

    func median(at now: UInt64) -> Double? {
        let values = points.filter { now >= $0.time && now - $0.time < 5_000_000_000 }.map(\.ms).sorted()
        guard !values.isEmpty else { return nil }
        let middle = (values[(values.count - 1) / 2] + values[values.count / 2]) / 2
        return (middle * 10).rounded() / 10
    }
}

/// Userspace NAT. Apps on the Mac think they are talking to the real server.
/// Each TCP flow becomes one spliced socket on the phone; UDP datagrams are
/// framed the same way. The upload window advances as the phone writes to
/// the cellular socket, keeping congestion isolated to its own flow.
final class NatEngine {
    static let utunMtu: Int = 1400
    // Leave 12 bytes for optional TCP timestamps so packets stay strictly <= utunMtu.
    static let maxMss4: UInt16 = UInt16(utunMtu - 40 - 12)
    static let maxMss6: UInt16 = UInt16(utunMtu - 60 - 12)
    private static let maxSendBufBytes = 8 * 1024 * 1024
    private static let stallTimeoutSec: TimeInterval = 30
    private let udpClock: () -> Date

    private func expired(_ flow: Flow, at now: Date) -> Bool {
        now.timeIntervalSince(flow.lastActive) >= (flow.key.dstPort == 53 ? 10 : 120)
    }
    private static let pingIntervalSec: TimeInterval = 0.5
    private static let sweepIntervalSec: TimeInterval = 2.5

    let link: RelayLink
    let blockQuic: Bool
    var onOutgoingPacket: ((UInt8, [UInt8]) -> Void)?
    var onDnsConfig: ((String, [String]) -> Void)?
    private var pumpEnded = false
    var linkDead: Bool { lock.withLock { pumpEnded } }
    private(set) var lastError = ""
    private(set) var lastPong = Date()
    private(set) var sawPong = false

    private var reportedCarrier = ""
    var carrierName: String {
        lock.lock()
        defer { lock.unlock() }
        return reportedCarrier
    }

    private var flows: [FlowKey: Flow] = [:]
    private var byId: [UInt32: Flow] = [:]
    private var nextId: UInt32 = 1
    private var ipIdent: UInt16 = 1
    private let lock = NSLock()
    private var stopped = false
    private var lastPing = Date.distantPast
    private var lastSweep = Date.distantPast
    private var outstandingPings: [UInt64] = []
    private var usbRxBytes: UInt64 = 0
    private var phoneTxBytes: UInt64 = 0

    // Per-second gaming telemetry accumulators (protected by lock).
    private var rollingRtt = RollingRtt()
    var usbRttMs: Double? {
        lock.lock()
        defer { lock.unlock() }
        return stopped ? nil : rollingRtt.median(at: DispatchTime.now().uptimeNanoseconds)
    }

    private var rttSamplesMs: [Double] = []
    private var intervalUdpTxPkts: UInt32 = 0
    private var intervalUdpRxPkts: UInt32 = 0
    private var intervalUdpRxJitterMaxMs: Double = 0
    private var intervalTcpTxBytes: UInt64 = 0
    private var intervalTcpRxBytes: UInt64 = 0
    private var phoneUdpRtAccum: UInt32 = 0
    private var phoneUdpBulkAccum: UInt32 = 0
    private var phoneUdpDropAccum: UInt32 = 0
    private var rtDrops: UInt32?
    private var txDrops: UInt32?
    private var phoneWriterWaitMaxMs: UInt32 = 0
    private var phoneUsbWriteMaxMs: UInt32 = 0
    private var sawPhoneTelemetry = false

    init(link: RelayLink, blockQuic: Bool = false, initialFlowId: UInt32 = 1, udpClock: @escaping () -> Date = Date.init) {
        nextId = max(1, initialFlowId)
        self.udpClock = udpClock
        self.link = link
        self.blockQuic = blockQuic
    }

    var flowCount: Int {
        lock.lock()
        defer { lock.unlock() }
        return flows.count
    }

    func metricsSnapshot() -> (rxBytes: UInt64, phoneTxBytes: UInt64) {
        lock.lock()
        defer { lock.unlock() }
        return (usbRxBytes, phoneTxBytes)
    }

    func takeTelemetryInterval() -> TelemetryInterval {
        lock.lock()
        var out = TelemetryInterval()
        if !rttSamplesMs.isEmpty {
            let sorted = rttSamplesMs.sorted()
            out.usbRttP50Ms = sorted[(sorted.count - 1) / 2]
            let p95Idx = min(sorted.count - 1, Int(ceil(Double(sorted.count) * 0.95)) - 1)
            out.usbRttP95Ms = sorted[p95Idx]
            out.usbRttMaxMs = sorted.last ?? 0
            rttSamplesMs.removeAll(keepingCapacity: true)
        }
        out.udpTxPkts = intervalUdpTxPkts
        out.udpRxPkts = intervalUdpRxPkts
        out.udpRxJitterMaxMs = intervalUdpRxJitterMaxMs
        out.tcpTxBytes = intervalTcpTxBytes
        out.tcpRxBytes = intervalTcpRxBytes
        var udpCount = 0
        var tcpCount = 0
        for flow in flows.values {
            if flow.udp { udpCount += 1 } else { tcpCount += 1 }
        }
        out.udpFlows = udpCount
        out.tcpFlows = tcpCount
        out.phoneUdpRt = phoneUdpRtAccum
        out.phoneUdpBulk = phoneUdpBulkAccum
        out.phoneUdpDrop = phoneUdpDropAccum
        out.phoneUdpRtDrop = rtDrops
        out.phoneUdpTxDrop = txDrops
        rtDrops = nil
        txDrops = nil
        out.phoneWriterWaitMaxMs = phoneWriterWaitMaxMs
        out.phoneUsbWriteMaxMs = phoneUsbWriteMaxMs
        out.hasPhoneTelemetry = sawPhoneTelemetry

        intervalUdpTxPkts = 0
        intervalUdpRxPkts = 0
        intervalUdpRxJitterMaxMs = 0
        intervalTcpTxBytes = 0
        intervalTcpRxBytes = 0
        phoneUdpRtAccum = 0
        phoneUdpBulkAccum = 0
        phoneUdpDropAccum = 0
        phoneWriterWaitMaxMs = 0
        phoneUsbWriteMaxMs = 0
        sawPhoneTelemetry = false
        lock.unlock()
        return out
    }

    func pauseForRestart() {
        lock.lock()
        stopped = true
        lock.unlock()
    }

    // The pump must have exited before the caller drains the previous session.
    func retireFlows() -> UInt32 {
        let (next, packets) = drainFlows()
        for (family, packet) in packets { onOutgoingPacket?(family, packet) }
        return next
    }

    // Keep only the small resets while waiting for USB, never the flow buffers.
    func drainFlows() -> (UInt32, [(UInt8, [UInt8])]) {
        lock.lock()
        let resets = flows.values.filter { !$0.udp }.map { ($0.key.af, rstPacket($0)) }
        flows.removeAll()
        byId.removeAll()
        let next = nextId
        lock.unlock()
        return (next, resets)
    }

    func requestStop() {
        lock.lock()
        stopped = true
        lock.unlock()
        link.close()
    }

    func ingest(ip: [UInt8]) {
        let effects = mutate { effects in
            self.handleIP(ip, effects: &effects)
        }
        flush(effects)
    }

    /// Blocks until the phone link dies or `requestStop` closes it.
    func pumpPhone() {
        while !isStopped() {
            let now = Date()
            if now.timeIntervalSince(lastPing) >= Self.pingIntervalSec {
                lastPing = now
                let sentNs = DispatchTime.now().uptimeNanoseconds
                lock.lock()
                if outstandingPings.count == 64 { outstandingPings.removeFirst() }
                outstandingPings.append(sentNs)
                lock.unlock()
                var pingPayload = [UInt8](repeating: 0, count: 8)
                for i in 0..<8 {
                    pingPayload[i] = UInt8((sentNs >> UInt64((7 - i) * 8)) & 0xFF)
                }
                do {
                    // Older relays echo only the first eight bytes. Keep PONG unchanged.
                    if let ms = usbRttMs {
                        pingPayload += [0, 0, 0, 0]
                        put32(UInt32((ms * 10).rounded()), &pingPayload, 8)
                    }
                    try link.send(type: SpefiProto.ping, id: 0, payload: pingPayload, priority: .control)
                } catch {
                    lastError = "ping: \(error)"
                    break
                }
            }
            if now.timeIntervalSince(lastSweep) >= Self.sweepIntervalSec {
                lastSweep = now
                sweepFlows()
            }
            if !link.waitReadable(ms: 200) { continue }
            do {
                repeat {
                    let frame = try link.recv()
                    receive(frame)
                } while link.hasBufferedFrame() && !isStopped()
            } catch {
                lastError = "recv: \(error)"
                break
            }
        }
        lock.withLock { pumpEnded = true }
    }

    private func isStopped() -> Bool {
        lock.lock()
        defer { lock.unlock() }
        return stopped
    }

    func sweepFlows() {
        let effects = mutate { effects in
            let now = Date()
            let udpNow = udpClock()
            let snapshot = Array(self.flows.values)
            for flow in snapshot {
                if flow.udp {
                    if expired(flow, at: udpNow) {
                        effects.frames.append((SpefiProto.udpClose, flow.id, [], .control))
                        self.drop(flow)
                    }
                    continue
                }
                if flow.opening && now.timeIntervalSince(flow.lastActive) > 20 {
                    effects.frames.append((SpefiProto.tcpClose, flow.id, [1], .control))
                    effects.packets.append((flow.key.af, self.rstPacket(flow)))
                    self.drop(flow)
                } else if let stalled = flow.stalledSince, !flow.sendBuf.isEmpty,
                          now.timeIntervalSince(stalled) > Self.stallTimeoutSec {
                    effects.frames.append((SpefiProto.tcpClose, flow.id, [1], .control))
                    effects.packets.append((flow.key.af, self.rstPacket(flow)))
                    self.drop(flow)
                } else if now.timeIntervalSince(flow.lastActive) > 600 {
                    effects.frames.append((SpefiProto.tcpClose, flow.id, [0], .control))
                    self.drop(flow)
                }
            }
        }
        flush(effects)
    }

    private func mutate(_ body: (inout Effects) -> Void) -> Effects {
        var effects = Effects()
        lock.lock()
        body(&effects)
        lock.unlock()
        return effects
    }

    private func flush(_ effects: Effects) {
        for frame in effects.frames {
            try? link.send(type: frame.0, id: frame.1, payload: frame.2, priority: frame.3)
        }
        for packet in effects.packets {
            onOutgoingPacket?(packet.0, packet.1)
        }
        if let cfg = effects.dnsConfig {
            onDnsConfig?(cfg.carrier, cfg.servers)
        }
    }

    var onDisconnectAck: (() -> Void)?

    func receive(_ frame: Frame) {
        flush(mutate { self.handleFrame(frame, effects: &$0) })
    }

    private func handleFrame(_ frame: Frame, effects: inout Effects) {
        switch frame.type {
        case SpefiProto.disconnectAck:
            onDisconnectAck?()
        case SpefiProto.dnsConfig:
            if frame.id == 0, frame.payload.count <= 512, let text = String(bytes: frame.payload, encoding: .utf8) {
                var carrier = ""
                var servers: [String] = []
                for rawLine in text.split(separator: "\n") {
                    let line = rawLine.trimmingCharacters(in: CharacterSet(charactersIn: " "))
                    if line.isEmpty { continue }
                    if line.hasPrefix("carrier=") {
                        carrier = String(line.dropFirst("carrier=".count))
                    } else {
                        servers.append(line)
                    }
                }
                reportedCarrier = sanitizeCarrier(carrier)
                effects.dnsConfig = (carrier: reportedCarrier, servers: Array(servers.prefix(4)))
            }
        case SpefiProto.pong:
            lastPong = Date()
            sawPong = true
            let nowNs = DispatchTime.now().uptimeNanoseconds
            if frame.payload.count >= 8 {
                var tx: UInt64 = 0
                for i in 0..<8 {
                    tx = (tx << 8) | UInt64(frame.payload[i])
                }
                phoneTxBytes = tx
            }
            if frame.payload.count >= 16 {
                let echoed = UInt64(read32(frame.payload, 8)) << 32 | UInt64(read32(frame.payload, 12))
                if echoed <= nowNs, let index = outstandingPings.firstIndex(of: echoed) {
                    outstandingPings.removeFirst(index + 1)
                    rollingRtt.record(sent: echoed, now: nowNs)
                    if rttSamplesMs.count < 256 {
                        rttSamplesMs.append(Double(nowNs - echoed) / 1_000_000)
                    }
                }
            }
            if frame.payload.count >= 36 {
                if frame.payload.count >= 44 {
                    rtDrops = (rtDrops ?? 0) &+ read32(frame.payload, 36)
                    txDrops = (txDrops ?? 0) &+ read32(frame.payload, 40)
                }
                sawPhoneTelemetry = true
                phoneUdpRtAccum &+= read32(frame.payload, 16)
                phoneUdpBulkAccum &+= read32(frame.payload, 20)
                phoneUdpDropAccum &+= read32(frame.payload, 24)
                phoneWriterWaitMaxMs = max(phoneWriterWaitMaxMs, read32(frame.payload, 28))
                phoneUsbWriteMaxMs = max(phoneUsbWriteMaxMs, read32(frame.payload, 32))
            }
        case SpefiProto.tcpOpenOk:
            guard let flow = byId[frame.id], flow.opening else { return }
            if frame.payload.count == 4 {
                let capacity = read32(frame.payload, 0)
                if capacity > 0 {
                    flow.uploadCapacity = capacity
                    flow.uploadCredit = capacity
                }
            }
            sendSynAck(flow, effects: &effects)
        case SpefiProto.tcpUploadCredit:
            guard let flow = byId[frame.id], let credit = flow.uploadCredit,
                  frame.payload.count == 4, !flow.clientFin else { return }
            let previousWindow = uploadWindow(flow)
            let returned = min(read32(frame.payload, 0), flow.uploadCapacity - credit)
            flow.uploadCredit = credit + returned
            if uploadWindow(flow) > previousWindow {
                sendAck(flow, effects: &effects)
            }
        case SpefiProto.tcpOpenFail:
            guard let flow = byId[frame.id] else { return }
            effects.packets.append((flow.key.af, rstPacket(flow)))
            drop(flow)
        case SpefiProto.tcpData:
            usbRxBytes &+= UInt64(frame.payload.count)
            intervalTcpRxBytes &+= UInt64(frame.payload.count)
            guard let flow = byId[frame.id], flow.synAckSent, !flow.serverFin else { return }
            flow.lastActive = Date()
            flow.sendBuf.append(contentsOf: frame.payload)
            flushSend(flow, effects: &effects)
            if flow.sendBuf.count > Self.maxSendBufBytes {
                effects.frames.append((SpefiProto.tcpClose, flow.id, [1], .control))
                effects.packets.append((flow.key.af, rstPacket(flow)))
                drop(flow)
            }
        case SpefiProto.tcpClose:
            guard let flow = byId[frame.id] else { return }
            if frame.payload.first == 1 {
                effects.packets.append((flow.key.af, rstPacket(flow)))
                drop(flow)
                return
            }
            flow.serverFin = true
            flushSend(flow, effects: &effects)
        case SpefiProto.udpData:
            usbRxBytes &+= UInt64(frame.payload.count)
            intervalUdpRxPkts &+= 1
            guard let flow = byId[frame.id], flow.udp else { return }
            // These are reassembled replies for the local stack. The outbound
            // path MTU must not silently discard large DNS or QUIC responses.
            guard frame.payload.count <= (flow.key.af == 6 ? 65527 : 65507) else { return }
            let nowNs = DispatchTime.now().uptimeNanoseconds
            if flow.lastUdpRxNs > 0 && nowNs >= flow.lastUdpRxNs {
                let deltaMs = Double(nowNs - flow.lastUdpRxNs) / 1_000_000.0
                if deltaMs < 1000 {
                    if let prev = flow.prevUdpInterArrivalMs {
                        let jitter = abs(deltaMs - prev)
                        if jitter > intervalUdpRxJitterMaxMs {
                            intervalUdpRxJitterMaxMs = jitter
                        }
                    }
                    flow.prevUdpInterArrivalMs = deltaMs
                } else {
                    flow.prevUdpInterArrivalMs = nil
                }
            }
            flow.lastUdpRxNs = nowNs
            flow.lastActive = udpClock()
            effects.packets.append((flow.key.af, udpPacket(flow, payload: frame.payload)))
        case SpefiProto.udpClose:
            if let flow = byId[frame.id] { drop(flow) }
        default:
            break
        }
    }

    private func handleIP(_ ip: [UInt8], effects: inout Effects) {
        guard let first = ip.first else { return }
        if first >> 4 == 4 {
            handle4(ip, effects: &effects)
        } else if first >> 4 == 6 {
            handle6(ip, effects: &effects)
        }
    }

    private func handle4(_ ip: [UInt8], effects: inout Effects) {
        guard ip.count >= 20 else { return }
        let ihl = Int(ip[0] & 0x0F) * 4
        guard ihl >= 20, ip.count >= ihl else { return }
        let frag = (UInt16(ip[6]) << 8) | UInt16(ip[7])
        if (frag & 0x3FFF) != 0 { return }
        let total = Int(read16(ip, 2))
        let end = min(ip.count, max(total, ihl))
        let src = ip[12..<16]
        let dst = ip[16..<20]
        if ip[16] >= 224 { return }
        let segment = ip[ihl..<end]
        switch ip[9] {
        case 6:
            handleTcp(af: 4, src: src, dst: dst, segment: segment, effects: &effects)
        case 17:
            handleUdp(af: 4, ip: ip, src: src, dst: dst, segment: segment, effects: &effects)
        default:
            break
        }
    }

    private func handle6(_ ip: [UInt8], effects: inout Effects) {
        guard ip.count >= 40 else { return }
        let payloadLen = Int(read16(ip, 4))
        let end = min(ip.count, 40 + payloadLen)
        guard end >= 40 else { return }
        let src = ip[8..<24]
        let dst = ip[24..<40]
        if ip[24] == 0xFF { return }

        // Walk standard IPv6 extension headers (Hop-by-Hop, Routing, Fragment, Dest Options).
        var next = ip[6]
        var offset = 40
        var hops = 0
        while hops < 6 {
            hops += 1
            if next == 6 || next == 17 { break }
            if next == 0 || next == 43 || next == 60 {
                guard offset + 2 <= end else { return }
                let hdrNext = ip[offset]
                let hdrLen = (Int(ip[offset + 1]) + 1) * 8
                guard offset + hdrLen <= end else { return }
                next = hdrNext
                offset += hdrLen
            } else if next == 44 {
                guard offset + 8 <= end else { return }
                let fragOffFlags = read16(ip, offset + 2)
                if (fragOffFlags & 0xFFF9) != 0 { return }
                next = ip[offset]
                offset += 8
            } else {
                return
            }
        }
        guard next == 6 || next == 17 else { return }
        let segment = ip[offset..<end]
        if next == 6 {
            handleTcp(af: 6, src: src, dst: dst, segment: segment, effects: &effects)
        } else {
            handleUdp(af: 6, ip: ip, src: src, dst: dst, segment: segment, effects: &effects)
        }
    }

    private func maxMss(for af: UInt8) -> UInt16 {
        af == 6 ? Self.maxMss6 : Self.maxMss4
    }

    private func handleTcp(af: UInt8, src: ArraySlice<UInt8>, dst: ArraySlice<UInt8>, segment: ArraySlice<UInt8>, effects: inout Effects) {
        guard segment.count >= 20 else { return }
        let srcPort = read16(segment, 0)
        let dstPort = read16(segment, 2)
        let seq = read32(segment, 4)
        let ack = read32(segment, 8)
        let dataOff = Int(segment[segment.startIndex + 12] >> 4) * 4
        guard dataOff >= 20, segment.count >= dataOff else { return }
        let flags = segment[segment.startIndex + 13]
        let window = read16(segment, 14)
        let payload = segment.dropFirst(dataOff)
        let key = FlowKey(proto: 6, af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)

        if flags & 0x02 != 0 && flags & 0x10 == 0 {
            if let existing = flows[key] {
                if existing.opening { return }
                effects.frames.append((SpefiProto.tcpClose, existing.id, [1], .control))
                drop(existing)
            }
            let parsed = parseSynOptions(segment, dataOff: dataOff)
            let capMss = maxMss(for: af)
            let clampedMss = parsed.mss.map { max(UInt16(536), min($0, capMss)) } ?? capMss
            let flow = Flow(id: nextId, key: key, udp: false, mss: clampedMss)
            nextId = nextId == .max ? 1 : nextId + 1
            flow.opening = true
            flow.clientNext = seq &+ 1
            flow.ourIsn = UInt32.random(in: 1...UInt32.max - 2)
            if let scale = parsed.scale {
                flow.peerScale = scale
                flow.receiveScale = 7
            }
            flow.peerWindow = UInt32(window)
            if flow.peerWindow == 0 { flow.peerWindow = 65535 }
            flows[key] = flow
            byId[flow.id] = flow
            let endpoint = endpointPayload(af: af, addr: Array(dst), port: dstPort)
            effects.frames.append((SpefiProto.tcpOpen, flow.id, endpoint + [SpefiProto.uploadCreditCapability], .control))
            return
        }

        guard let flow = flows[key] else { return }
        flow.lastActive = Date()
        if flags & 0x04 != 0 {
            effects.frames.append((SpefiProto.tcpClose, flow.id, [1], .control))
            drop(flow)
            return
        }
        if flags & 0x10 != 0, flow.synAckSent {
            let advance = Int32(bitPattern: ack &- flow.sndUna)
            let within = Int32(bitPattern: ack &- flow.sndNxt) <= 0
            if advance > 0 && within { flow.sndUna = ack; flow.stalledSince = nil }
            let scaled = UInt32(window) << UInt32(flow.peerScale)
            flow.peerWindow = scaled == 0 ? 0 : scaled
            flushSend(flow, effects: &effects)
        }
        if !flow.synAckSent { return }
        if !payload.isEmpty {
            let count = UInt32(payload.count)
            if !flow.clientFin, seq == flow.clientNext, count <= (flow.uploadCredit ?? .max) {
                intervalTcpTxBytes &+= UInt64(payload.count)
                effects.frames.append((SpefiProto.tcpData, flow.id, Array(payload), .bulk))
                flow.clientNext &+= count
                if let credit = flow.uploadCredit {
                    flow.uploadCredit = credit - count
                }
            }
            // A duplicate segment or zero-window probe still needs an ACK.
            sendAck(flow, effects: &effects)
        }
        if flags & 0x01 != 0 {
            let finSeq = seq &+ UInt32(payload.count)
            if finSeq == flow.clientNext && !flow.clientFin {
                flow.clientFin = true
                flow.clientNext &+= 1
                effects.frames.append((SpefiProto.tcpClose, flow.id, [0], .control))
                sendAck(flow, effects: &effects)
                if flow.finSent { drop(flow) }
            }
        }
    }

    private func handleUdp(
        af: UInt8,
        ip: [UInt8],
        src: ArraySlice<UInt8>,
        dst: ArraySlice<UInt8>,
        segment: ArraySlice<UInt8>,
        effects: inout Effects
    ) {
        guard segment.count >= 8 else { return }
        let srcPort = read16(segment, 0)
        let dstPort = read16(segment, 2)

        // Optional clean QUIC (UDP/443) rejection: immediately return ICMP Port Unreachable
        // so browsers fall back to TCP/443 in milliseconds instead of stalling.
        if blockQuic && dstPort == 443 {
            if let icmp = icmpPortUnreachable(af: af, origIp: ip, src: Array(src), dst: Array(dst)) {
                effects.packets.append((af, icmp))
            }
            return
        }

        // Enforce Path MTU for UDP/QUIC so PMTUD converges immediately without silent drops.
        if ip.count > Self.utunMtu {
            if let icmp = icmpPacketTooBig(af: af, origIp: ip, src: Array(src), dst: Array(dst), mtu: UInt16(Self.utunMtu)) {
                effects.packets.append((af, icmp))
            }
            return
        }

        let length = Int(read16(segment, 4))
        guard length >= 8, length <= segment.count else { return }
        let payload = Array(segment.prefix(length).dropFirst(8))
        let key = FlowKey(proto: 17, af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)
        // A packet can arrive between the idle deadline and the periodic sweep.
        let now = udpClock()
        if let old = flows[key], old.udp, expired(old, at: now) {
            effects.frames.append((SpefiProto.udpClose, old.id, [], .control))
            drop(old)
        }
        let flow: Flow
        if let existing = flows[key] {
            flow = existing
        } else {
            flow = Flow(id: nextId, key: key, udp: true, mss: maxMss(for: af))
            nextId = nextId == .max ? 1 : nextId + 1
            flows[key] = flow
            byId[flow.id] = flow
            effects.frames.append((SpefiProto.udpOpen, flow.id, endpointPayload(af: af, addr: Array(dst), port: dstPort), .control))
        }
        flow.lastActive = now
        intervalUdpTxPkts &+= 1

        let nowNs = DispatchTime.now().uptimeNanoseconds
        if flow.udpPriority == nil { flow.udpPriority = UdpPriority() }
        let isRealtime = flow.udpPriority?.isRealtime(port: dstPort, bytes: payload.count, now: nowNs) ?? false
        effects.frames.append((SpefiProto.udpData, flow.id, payload, isRealtime ? .realtimeUdp : .bulk))
    }

    private func icmpPortUnreachable(af: UInt8, origIp: [UInt8], src: [UInt8], dst: [UInt8]) -> [UInt8]? {
        if af == 4 {
            let ihl = Int(origIp[0] & 0x0F) * 4
            let quoteLen = min(origIp.count, ihl + 8)
            var icmp = [UInt8](repeating: 0, count: 8 + quoteLen)
            icmp[0] = 3 // Destination Unreachable
            icmp[1] = 3 // Port Unreachable
            icmp.replaceSubrange(8..<icmp.count, with: origIp[0..<quoteLen])
            let c = internetChecksum(icmp)
            put16(c, &icmp, 2)
            return build4(proto: 1, src: dst, dst: src, segment: icmp)
        } else {
            let quoteLen = min(origIp.count, 1280 - 40 - 8)
            var icmp = [UInt8](repeating: 0, count: 8 + quoteLen)
            icmp[0] = 1 // Destination Unreachable
            icmp[1] = 4 // Port Unreachable
            icmp.replaceSubrange(8..<icmp.count, with: origIp[0..<quoteLen])
            let c = icmpv6Checksum6(src: dst, dst: src, icmp: icmp)
            put16(c, &icmp, 2)
            return build6(proto: 58, src: dst, dst: src, segment: icmp)
        }
    }

    private func icmpPacketTooBig(af: UInt8, origIp: [UInt8], src: [UInt8], dst: [UInt8], mtu: UInt16) -> [UInt8]? {
        if af == 4 {
            let ihl = Int(origIp[0] & 0x0F) * 4
            let quoteLen = min(origIp.count, ihl + 8)
            var icmp = [UInt8](repeating: 0, count: 8 + quoteLen)
            icmp[0] = 3 // Destination Unreachable
            icmp[1] = 4 // Fragmentation Needed and DF set
            put16(mtu, &icmp, 6)
            icmp.replaceSubrange(8..<icmp.count, with: origIp[0..<quoteLen])
            let c = internetChecksum(icmp)
            put16(c, &icmp, 2)
            return build4(proto: 1, src: dst, dst: src, segment: icmp)
        } else {
            let quoteLen = min(origIp.count, 1280 - 40 - 8)
            var icmp = [UInt8](repeating: 0, count: 8 + quoteLen)
            icmp[0] = 2 // Packet Too Big
            icmp[1] = 0
            put32(UInt32(mtu), &icmp, 4)
            icmp.replaceSubrange(8..<icmp.count, with: origIp[0..<quoteLen])
            let c = icmpv6Checksum6(src: dst, dst: src, icmp: icmp)
            put16(c, &icmp, 2)
            return build6(proto: 58, src: dst, dst: src, segment: icmp)
        }
    }

    private func sendSynAck(_ flow: Flow, effects: inout Effects) {
        if flow.synAckSent { return }
        flow.synAckSent = true
        flow.opening = false
        flow.sndUna = flow.ourIsn
        flow.sndNxt = flow.ourIsn &+ 1
        let options = synOptions(mss: flow.mss, scale: flow.receiveScale)
        let packet = tcpPacket(
            flow: flow,
            seq: flow.ourIsn,
            ack: flow.clientNext,
            flags: 0x12,
            payload: [],
            options: options
        )
        effects.packets.append((flow.key.af, packet))
    }

    private func sendAck(_ flow: Flow, effects: inout Effects) {
        let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x10, payload: [], options: [])
        effects.packets.append((flow.key.af, packet))
    }

    private func sendFin(_ flow: Flow, effects: inout Effects) {
        let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x11, payload: [], options: [])
        flow.sndNxt &+= 1
        effects.packets.append((flow.key.af, packet))
    }

    private func flushSend(_ flow: Flow, effects: inout Effects) {
        guard flow.synAckSent else { return }
        let segMax = Int(flow.mss)
        while !flow.sendBuf.isEmpty {
            let room = Int32(bitPattern: (flow.sndUna &+ flow.peerWindow) &- flow.sndNxt)
            if room <= 0 { break }
            let n = min(flow.sendBuf.count, Int(room), segMax)
            let chunk = flow.sendBuf.prefix(n)
            flow.sendBuf.removeFirst(n)
            let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x18, payload: chunk, options: [])
            flow.sndNxt &+= UInt32(n)
            effects.packets.append((flow.key.af, packet))
        }
        if flow.sendBuf.isEmpty {
            flow.sendBuf = []
            flow.stalledSince = nil
            if flow.serverFin && !flow.finSent {
                flow.finSent = true
                sendFin(flow, effects: &effects)
                if flow.clientFin { drop(flow) }
            }
        } else {
            // ArraySlice makes each prefix removal constant time. Periodically
            // release already-sent storage even if this connection never idles.
            if flow.sendBuf.startIndex >= 1024 * 1024 {
                flow.sendBuf = ArraySlice(Array(flow.sendBuf))
            }
            if flow.stalledSince == nil { flow.stalledSince = Date() }
        }
    }

    private func drop(_ flow: Flow) {
        flows.removeValue(forKey: flow.key)
        byId.removeValue(forKey: flow.id)
    }

    private func rstPacket(_ flow: Flow) -> [UInt8] {
        tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x14, payload: [], options: [])
    }

    private func synOptions(mss: UInt16, scale: UInt8) -> [UInt8] {
        var options: [UInt8] = [2, 4, UInt8(mss >> 8), UInt8(mss & 0xFF)]
        if scale > 0 {
            options += [1, 3, 3, scale]
        }
        return options + [1, 1, 4, 2]
    }

    private func parseSynOptions(_ tcp: ArraySlice<UInt8>, dataOff: Int) -> (mss: UInt16?, scale: UInt8?) {
        var mss: UInt16?
        var scale: UInt8?
        var i = 20
        while i < dataOff && i < tcp.count {
            let kind = tcp[tcp.startIndex + i]
            if kind == 0 { break }
            if kind == 1 { i += 1; continue }
            if i + 1 >= tcp.count { break }
            let len = Int(tcp[tcp.startIndex + i + 1])
            if len < 2 || i + len > dataOff { break }
            if kind == 2 && len == 4 && i + 3 < tcp.count {
                mss = read16(tcp, i + 2)
            } else if kind == 3 && len == 3 && i + 2 < tcp.count {
                scale = min(tcp[tcp.startIndex + i + 2], 14)
            }
            i += len
        }
        return (mss, scale)
    }

    private func uploadWindow(_ flow: Flow, syn: Bool = false) -> UInt16 {
        let bytes = min(flow.uploadCredit ?? .max, 256 * 1024)
        return UInt16(clamping: bytes >> (syn ? 0 : flow.receiveScale))
    }

    // Construct directly in the packet returned to utun. Only owned bytes escape.
    private func reply(_ key: FlowKey, length: Int) -> [UInt8] {
        let v6 = key.af == 6
        let h = v6 ? 40 : 20
        var ip = [UInt8](repeating: 0, count: h + length)
        let width = v6 ? 16 : 4
        ip.withUnsafeMutableBufferPointer { bytes in
            key.dst.copyBytes(to: bytes.baseAddress! + h - 2 * width, count: width)
            key.src.copyBytes(to: bytes.baseAddress! + h - width, count: width)
        }
        if v6 {
            ip[0] = 0x60
            put16(UInt16(length), &ip, 4)
            ip[6] = key.proto
            ip[7] = 64
        } else {
            ip[0] = 0x45
            put16(UInt16(ip.count), &ip, 2)
            put16(ipIdent, &ip, 4)
            ipIdent &+= 1
            put16(0x4000, &ip, 6)
            ip[8] = 64
            ip[9] = key.proto
            let sum = internetChecksum(ip[..<h])
            put16(sum, &ip, 10)
        }
        put16(key.dstPort, &ip, h)
        put16(key.srcPort, &ip, h + 2)
        return ip
    }

    private func finishReply(_ ip: inout [UInt8], _ key: FlowKey, at h: Int) {
        let sum = replyChecksum(ip, header: h, proto: key.proto)
        put16(sum, &ip, h + (key.proto == 6 ? 16 : 6))
    }

    private func tcpPacket(flow: Flow, seq: UInt32, ack: UInt32, flags: UInt8, payload: ArraySlice<UInt8>, options: [UInt8]) -> [UInt8] {
        let h = flow.key.af == 6 ? 40 : 20
        let header = 20 + options.count
        var ip = reply(flow.key, length: header + payload.count)
        put32(seq, &ip, h + 4)
        put32(ack, &ip, h + 8)
        ip[h + 12] = UInt8(header / 4) << 4
        ip[h + 13] = flags
        put16(uploadWindow(flow, syn: flags & 0x02 != 0), &ip, h + 14)
        if !options.isEmpty { ip.replaceSubrange((h + 20)..<(h + header), with: options) }
        if !payload.isEmpty { ip.replaceSubrange((h + header)..<ip.count, with: payload) }
        finishReply(&ip, flow.key, at: h)
        return ip
    }

    private func udpPacket(_ flow: Flow, payload: [UInt8]) -> [UInt8] {
        let h = flow.key.af == 6 ? 40 : 20
        var ip = reply(flow.key, length: 8 + payload.count)
        put16(UInt16(8 + payload.count), &ip, h + 4)
        ip.replaceSubrange((h + 8)..<ip.count, with: payload)
        finishReply(&ip, flow.key, at: h)
        return ip
    }

    private func build4(proto: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8]) -> [UInt8] {
        var ip = [UInt8](repeating: 0, count: 20 + segment.count)
        ip[0] = 0x45
        put16(UInt16(ip.count), &ip, 2)
        put16(ipIdent, &ip, 4)
        ipIdent &+= 1
        put16(0x4000, &ip, 6)
        ip[8] = 64
        ip[9] = proto
        ip.replaceSubrange(12..<16, with: src.prefix(4))
        ip.replaceSubrange(16..<20, with: dst.prefix(4))
        let c = internetChecksum(ip[0..<20])
        put16(c, &ip, 10)
        ip.replaceSubrange(20..<ip.count, with: segment)
        return ip
    }

    private func build6(proto: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8]) -> [UInt8] {
        var ip = [UInt8](repeating: 0, count: 40 + segment.count)
        ip[0] = 0x60
        put16(UInt16(segment.count), &ip, 4)
        ip[6] = proto
        ip[7] = 64
        let src16 = pad16(src)
        let dst16 = pad16(dst)
        ip.replaceSubrange(8..<24, with: src16)
        ip.replaceSubrange(24..<40, with: dst16)
        ip.replaceSubrange(40..<ip.count, with: segment)
        return ip
    }

    private func pad16(_ addr: [UInt8]) -> [UInt8] {
        if addr.count >= 16 { return Array(addr.prefix(16)) }
        return addr + [UInt8](repeating: 0, count: 16 - addr.count)
    }

    private func sanitizeCarrier(_ raw: String) -> String {
        let trimmed = raw.trimmingCharacters(in: CharacterSet(charactersIn: " "))
        guard !trimmed.isEmpty, trimmed.count <= 24 else { return "" }
        let ok = trimmed.unicodeScalars.allSatisfy { s in
            (s.value >= 0x30 && s.value <= 0x39) || // 0-9
            (s.value >= 0x41 && s.value <= 0x5A) || // A-Z
            (s.value >= 0x61 && s.value <= 0x7A) || // a-z
            s == " " || s == "&" || s == "-" || s == "!"
        }
        return ok ? trimmed : ""
    }
}
