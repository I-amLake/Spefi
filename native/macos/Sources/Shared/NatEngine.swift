import Foundation

struct FlowKey: Hashable {
    var af: UInt8
    var src: Data
    var srcPort: UInt16
    var dst: Data
    var dstPort: UInt16
}

private struct Effects {
    var frames: [(UInt8, UInt32, [UInt8])] = []
    var packets: [(UInt8, [UInt8])] = []
}

final class Flow {
    let id: UInt32
    let key: FlowKey
    let udp: Bool
    var peerScale: UInt8 = 0
    var clientNext: UInt32 = 0
    var ourIsn: UInt32 = 0
    var sndUna: UInt32 = 0
    var sndNxt: UInt32 = 0
    var peerWindow: UInt32 = 65535
    var sendBuf: [UInt8] = []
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

    init(id: UInt32, key: FlowKey, udp: Bool) {
        self.id = id
        self.key = key
        self.udp = udp
    }
}

/// Userspace NAT. Apps on the Mac think they are talking to the real server.
/// Each TCP flow becomes one spliced socket on the phone; UDP datagrams are
/// framed the same way. The upload window advances as the phone writes to
/// the cellular socket, keeping congestion isolated to its own flow.
final class NatEngine {
    let link: RelayLink
    var onOutgoingPacket: ((UInt8, [UInt8]) -> Void)?
    private(set) var linkDead = false
    private(set) var lastError = ""
    private(set) var lastPong = Date()
    private(set) var sawPong = false

    private var flows: [FlowKey: Flow] = [:]
    private var byId: [UInt32: Flow] = [:]
    private var nextId: UInt32 = 1
    private var ipIdent: UInt16 = 1
    private let lock = NSLock()
    private var stopped = false
    private var lastPing = Date.distantPast
    private var usbRxBytes: UInt64 = 0
    private var phoneTxBytes: UInt64 = 0

    init(link: RelayLink) {
        self.link = link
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
            if Date().timeIntervalSince(lastPing) > 2.5 {
                lastPing = Date()
                do {
                    try link.send(type: SpefiProto.ping, id: 0, payload: [])
                } catch {
                    lastError = "ping: \(error)"
                    break
                }
                sweepFlows()
            }
            if !link.waitReadable(ms: 200) { continue }
            do {
                let frame = try link.recv()
                let effects = mutate { effects in
                    self.handleFrame(frame, effects: &effects)
                }
                flush(effects)
            } catch {
                lastError = "recv: \(error)"
                break
            }
        }
        linkDead = true
    }

    private func isStopped() -> Bool {
        lock.lock()
        defer { lock.unlock() }
        return stopped
    }

    private func sweepFlows() {
        let effects = mutate { effects in
            let now = Date()
            let snapshot = Array(self.flows.values)
            for flow in snapshot {
                if flow.udp {
                    if now.timeIntervalSince(flow.lastActive) > 45 {
                        effects.frames.append((SpefiProto.udpClose, flow.id, []))
                        self.drop(flow)
                    }
                    continue
                }
                if flow.opening && now.timeIntervalSince(flow.lastActive) > 20 {
                    effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))
                    effects.packets.append((flow.key.af, self.rstPacket(flow)))
                    self.drop(flow)
                } else if let stalled = flow.stalledSince, !flow.sendBuf.isEmpty, now.timeIntervalSince(stalled) > 15 {
                    effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))
                    effects.packets.append((flow.key.af, self.rstPacket(flow)))
                    self.drop(flow)
                } else if now.timeIntervalSince(flow.lastActive) > 600 {
                    effects.frames.append((SpefiProto.tcpClose, flow.id, [0]))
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
            try? link.send(type: frame.0, id: frame.1, payload: frame.2)
        }
        for packet in effects.packets {
            onOutgoingPacket?(packet.0, packet.1)
        }
    }

    var onDisconnectAck: (() -> Void)?

    private func handleFrame(_ frame: Frame, effects: inout Effects) {
        switch frame.type {
        case SpefiProto.disconnectAck:
            onDisconnectAck?()
        case SpefiProto.pong:
            lastPong = Date()
            sawPong = true
            if frame.payload.count >= 8 {
                var tx: UInt64 = 0
                for i in 0..<8 {
                    tx = (tx << 8) | UInt64(frame.payload[i])
                }
                phoneTxBytes = tx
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
            guard let flow = byId[frame.id], flow.synAckSent else { return }
            flow.lastActive = Date()
            flow.sendBuf.append(contentsOf: frame.payload)
            flushSend(flow, effects: &effects)
            if flow.sendBuf.count > 2_000_000 {
                effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))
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
            if !flow.serverFin {
                flow.serverFin = true
                if flow.synAckSent { sendFin(flow, effects: &effects) }
            }
            if flow.clientFin { drop(flow) }
        case SpefiProto.udpData:
            usbRxBytes &+= UInt64(frame.payload.count)
            guard let flow = byId[frame.id], flow.udp else { return }
            flow.lastActive = Date()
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
        let src = Array(ip[12..<16])
        let dst = Array(ip[16..<20])
        if dst[0] >= 224 || dst == [255, 255, 255, 255] { return }
        let segment = Array(ip[ihl..<end])
        switch ip[9] {
        case 6:
            handleTcp(af: 4, src: src, dst: dst, segment: segment, effects: &effects)
        case 17:
            handleUdp(af: 4, src: src, dst: dst, segment: segment, effects: &effects)
        default:
            break
        }
    }

    private func handle6(_ ip: [UInt8], effects: inout Effects) {
        guard ip.count >= 40 else { return }
        let next = ip[6]
        guard next == 6 || next == 17 else { return }
        let payloadLen = Int(read16(ip, 4))
        let end = min(ip.count, 40 + payloadLen)
        guard end >= 40 else { return }
        let src = Array(ip[8..<24])
        let dst = Array(ip[24..<40])
        if dst[0] == 0xFF { return }
        let segment = Array(ip[40..<end])
        if next == 6 {
            handleTcp(af: 6, src: src, dst: dst, segment: segment, effects: &effects)
        } else {
            handleUdp(af: 6, src: src, dst: dst, segment: segment, effects: &effects)
        }
    }

    private func handleTcp(af: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8], effects: inout Effects) {
        guard segment.count >= 20 else { return }
        let srcPort = read16(segment, 0)
        let dstPort = read16(segment, 2)
        let seq = read32(segment, 4)
        let ack = read32(segment, 8)
        let dataOff = Int(segment[12] >> 4) * 4
        guard dataOff >= 20, segment.count >= dataOff else { return }
        let flags = segment[13]
        let window = read16(segment, 14)
        let payload = Array(segment[dataOff...])
        let key = FlowKey(af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)

        if flags & 0x02 != 0 && flags & 0x10 == 0 {
            if let existing = flows[key] {
                if existing.opening { return }
                effects.frames.append((SpefiProto.tcpClose, existing.id, [1]))
                drop(existing)
            }
            let flow = Flow(id: nextId, key: key, udp: false)
            nextId &+= 1
            flow.opening = true
            flow.clientNext = seq &+ 1
            flow.ourIsn = UInt32.random(in: 1...UInt32.max - 2)
            if let scale = parseScale(segment, dataOff: dataOff) {
                flow.peerScale = scale
                flow.receiveScale = 7
            }
            flow.peerWindow = UInt32(window)
            if flow.peerWindow == 0 { flow.peerWindow = 65535 }
            flows[key] = flow
            byId[flow.id] = flow
            let endpoint = endpointPayload(af: af, addr: dst, port: dstPort)
            effects.frames.append((SpefiProto.tcpOpen, flow.id, endpoint + [SpefiProto.uploadCreditCapability]))
            return
        }

        guard let flow = flows[key] else { return }
        flow.lastActive = Date()
        if flags & 0x04 != 0 {
            effects.frames.append((SpefiProto.tcpClose, flow.id, [1]))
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
                effects.frames.append((SpefiProto.tcpData, flow.id, payload))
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
                effects.frames.append((SpefiProto.tcpClose, flow.id, [0]))
                sendFin(flow, effects: &effects)
                if flow.serverFin { drop(flow) }
            }
        }
    }

    private func handleUdp(af: UInt8, src: [UInt8], dst: [UInt8], segment: [UInt8], effects: inout Effects) {
        guard segment.count >= 8 else { return }
        let srcPort = read16(segment, 0)
        let dstPort = read16(segment, 2)
        let length = Int(read16(segment, 4))
        let end = min(segment.count, max(length, 8))
        guard end >= 8 else { return }
        let payload = Array(segment[8..<end])
        let key = FlowKey(af: af, src: Data(src), srcPort: srcPort, dst: Data(dst), dstPort: dstPort)
        let flow: Flow
        if let existing = flows[key] {
            flow = existing
        } else {
            flow = Flow(id: nextId, key: key, udp: true)
            nextId &+= 1
            flows[key] = flow
            byId[flow.id] = flow
            effects.frames.append((SpefiProto.udpOpen, flow.id, endpointPayload(af: af, addr: dst, port: dstPort)))
        }
        flow.lastActive = Date()
        effects.frames.append((SpefiProto.udpData, flow.id, payload))
    }

    private func sendSynAck(_ flow: Flow, effects: inout Effects) {
        if flow.synAckSent { return }
        flow.synAckSent = true
        flow.opening = false
        flow.sndUna = flow.ourIsn
        flow.sndNxt = flow.ourIsn &+ 1
        let options = synOptions(scale: flow.receiveScale)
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
        while !flow.sendBuf.isEmpty {
            let room = Int32(bitPattern: (flow.sndUna &+ flow.peerWindow) &- flow.sndNxt)
            if room <= 0 { break }
            let n = min(flow.sendBuf.count, Int(room), 1240)
            let chunk = Array(flow.sendBuf.prefix(n))
            flow.sendBuf.removeFirst(n)
            let packet = tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x18, payload: chunk, options: [])
            flow.sndNxt &+= UInt32(n)
            effects.packets.append((flow.key.af, packet))
        }
        if flow.sendBuf.isEmpty {
            flow.stalledSince = nil
        } else if flow.stalledSince == nil {
            flow.stalledSince = Date()
        }
    }

    private func drop(_ flow: Flow) {
        flows.removeValue(forKey: flow.key)
        byId.removeValue(forKey: flow.id)
    }

    private func rstPacket(_ flow: Flow) -> [UInt8] {
        tcpPacket(flow: flow, seq: flow.sndNxt, ack: flow.clientNext, flags: 0x14, payload: [], options: [])
    }

    private func synOptions(scale: UInt8) -> [UInt8] {
        let mss: UInt16 = 1240
        var options: [UInt8] = [2, 4, UInt8(mss >> 8), UInt8(mss & 0xFF)]
        if scale > 0 {
            options += [1, 3, 3, scale]
        }
        return options + [1, 1, 4, 2]
    }

    private func parseScale(_ tcp: [UInt8], dataOff: Int) -> UInt8? {
        var i = 20
        while i < dataOff && i < tcp.count {
            let kind = tcp[i]
            if kind == 0 { break }
            if kind == 1 { i += 1; continue }
            if i + 1 >= tcp.count { break }
            let len = Int(tcp[i + 1])
            if len < 2 || i + len > dataOff { break }
            if kind == 3 && len == 3 && i + 2 < tcp.count {
                return min(tcp[i + 2], 14)
            }
            i += len
        }
        return nil
    }

    private func uploadWindow(_ flow: Flow, syn: Bool = false) -> UInt16 {
        let bytes = min(flow.uploadCredit ?? .max, 256 * 1024)
        return UInt16(clamping: bytes >> (syn ? 0 : flow.receiveScale))
    }

    private func tcpPacket(flow: Flow, seq: UInt32, ack: UInt32, flags: UInt8, payload: [UInt8], options: [UInt8]) -> [UInt8] {
        let src = Array(flow.key.dst)
        let dst = Array(flow.key.src)
        let srcPort = flow.key.dstPort
        let dstPort = flow.key.srcPort
        if flow.key.af == 6 {
            return build6(proto: 6, src: src, dst: dst, segment: tcpSegment(
                srcPort: srcPort, dstPort: dstPort, seq: seq, ack: ack, flags: flags, window: uploadWindow(flow, syn: flags & 0x02 != 0), payload: payload, options: options,
                checksum: { tcp in tcpChecksum6(src: src, dst: dst, tcp: tcp) }
            ))
        }
        return build4(proto: 6, src: src, dst: dst, segment: tcpSegment(
            srcPort: srcPort, dstPort: dstPort, seq: seq, ack: ack, flags: flags, window: uploadWindow(flow, syn: flags & 0x02 != 0), payload: payload, options: options,
            checksum: { tcp in tcpChecksum4(src: src, dst: dst, tcp: tcp) }
        ))
    }

    private func udpPacket(_ flow: Flow, payload: [UInt8]) -> [UInt8] {
        let src = Array(flow.key.dst)
        let dst = Array(flow.key.src)
        var udp = [UInt8](repeating: 0, count: 8 + payload.count)
        put16(flow.key.dstPort, &udp, 0)
        put16(flow.key.srcPort, &udp, 2)
        put16(UInt16(udp.count), &udp, 4)
        udp.replaceSubrange(8..<udp.count, with: payload)
        if flow.key.af == 6 {
            let c = udpChecksum6(src: src, dst: dst, udp: udp)
            put16(c, &udp, 6)
            return build6(proto: 17, src: src, dst: dst, segment: udp)
        }
        return build4(proto: 17, src: src, dst: dst, segment: udp)
    }

    private func tcpSegment(
        srcPort: UInt16, dstPort: UInt16, seq: UInt32, ack: UInt32, flags: UInt8, window: UInt16,
        payload: [UInt8], options: [UInt8], checksum: ([UInt8]) -> UInt16
    ) -> [UInt8] {
        let headerLen = 20 + options.count
        var tcp = [UInt8](repeating: 0, count: headerLen + payload.count)
        put16(srcPort, &tcp, 0)
        put16(dstPort, &tcp, 2)
        put32(seq, &tcp, 4)
        put32(ack, &tcp, 8)
        tcp[12] = UInt8(headerLen / 4) << 4
        tcp[13] = flags
        put16(window, &tcp, 14)
        if !options.isEmpty { tcp.replaceSubrange(20..<20 + options.count, with: options) }
        if !payload.isEmpty { tcp.replaceSubrange(headerLen..<tcp.count, with: payload) }
        let c = checksum(tcp)
        put16(c, &tcp, 16)
        return tcp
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
        let c = internetChecksum(Array(ip[0..<20]))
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
}
