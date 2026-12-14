import Darwin
import Foundation

let pidPath = "/tmp/spefi-tun.pid"

if CommandLine.arguments.contains("--stop") {
    logTun("--stop invoked")
    if let raw = try? String(contentsOfFile: pidPath, encoding: .utf8),
       let pid = pid_t(raw.trimmingCharacters(in: .whitespacesAndNewlines)), pid > 1 {
        logTun("--stop sending SIGTERM to pid \(pid)")
        _ = kill(pid, SIGTERM)
    } else {
        logTun("--stop found no live spefi-tun pid")
    }
    exit(0)
}

var stopFlag: Int32 = 0
signal(SIGPIPE, SIG_IGN)
signal(SIGTERM, SIG_IGN)
signal(SIGINT, SIG_IGN)

if geteuid() != 0 {
    fputs("spefi-tun must run as root to open a utun interface\n", stderr)
    exit(2)
}

if CommandLine.arguments.contains("--check") {
    exit(0)
}
if CommandLine.arguments.contains("--uninstall-sudoers") {
    try? FileManager.default.removeItem(atPath: "/etc/sudoers.d/spefi")
    try? FileManager.default.removeItem(atPath: "/Library/PrivilegedHelperTools/dev.spefi.tether.session")
    try? FileManager.default.removeItem(atPath: "/Library/PrivilegedHelperTools/dev.spefi.tether.tun")
    exit(0)
}

var port = SpefiProto.port
var useAdb = false
var resetOnStart = false
var dnsMode = "carrier"
var blockQuic = false
var index = 1
while index < CommandLine.arguments.count {
    let arg = CommandLine.arguments[index]
    if arg == "--port", index + 1 < CommandLine.arguments.count {
        port = UInt16(CommandLine.arguments[index + 1]) ?? port
        index += 2
    } else if arg == "--dns-mode", index + 1 < CommandLine.arguments.count {
        dnsMode = CommandLine.arguments[index + 1]
        index += 2
    } else if arg == "--block-quic" {
        blockQuic = true
        index += 1
    } else if arg == "--adb" {
        useAdb = true
        index += 1
    } else if arg == "--reset" {
        resetOnStart = true
        index += 1
    } else {
        index += 1
    }
}

let statusPath = "/tmp/spefi-status.json"
let logPath = "/tmp/spefi-tun.log"
let telemetryPath = "/tmp/spefi-telemetry.jsonl"

func logTun(_ msg: String) {
    let ts = ISO8601DateFormatter().string(from: Date())
    let line = "[\(ts)] \(msg)\n"
    if let attrs = try? FileManager.default.attributesOfItem(atPath: logPath),
       let size = attrs[.size] as? UInt64, size > 200_000 {
        try? Data().write(to: URL(fileURLWithPath: logPath))
    }
    if let data = line.data(using: .utf8) {
        if let fh = FileHandle(forWritingAtPath: logPath) {
            fh.seekToEndOfFile()
            fh.write(data)
            try? fh.close()
        } else {
            try? data.write(to: URL(fileURLWithPath: logPath))
            chmod(logPath, 0o644)
        }
    }
}

func appendTelemetry(_ line: String) {
    if let attrs = try? FileManager.default.attributesOfItem(atPath: telemetryPath),
       let size = attrs[.size] as? UInt64, size > 512_000 {
        try? Data().write(to: URL(fileURLWithPath: telemetryPath))
    }
    guard let data = (line + "\n").data(using: .utf8) else { return }
    if let fh = FileHandle(forWritingAtPath: telemetryPath) {
        fh.seekToEndOfFile()
        fh.write(data)
        try? fh.close()
    } else {
        try? data.write(to: URL(fileURLWithPath: telemetryPath))
        chmod(telemetryPath, 0o644)
    }
}
var state = "starting"
var detail = "starting relay"
var ifname = ""
var phoneLinked = false
var recvPct = 0
var recvMbps = 0.0
var engineBox: NatEngine?
let linkLock = NSLock()
var activeLink: RelayLink?

func writeStatus() {
    let flows = engineBox?.flowCount ?? 0
    let pongAgo: Int
    if let engine = engineBox {
        pongAgo = Int(Date().timeIntervalSince(engine.lastPong) * 1000)
    } else {
        pongAgo = -1
    }
    let safe = detail.replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "\"", with: "\\\"")
    let safeCarrier = (engineBox?.carrierName ?? "").replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "\"", with: "\\\"")
    let mbpsStr = String(format: "%.1f", recvMbps)
    let linkedStr = phoneLinked ? "true" : "false"
    let json = """
    {"pid":\(getpid()),"state":"\(state)","ifname":"\(ifname)","carrier":"\(safeCarrier)","flows":\(flows),"lastPongAgoMs":\(pongAgo),"phoneLinked":\(linkedStr),"recvPct":\(recvPct),"recvMbps":\(mbpsStr),"detail":"\(safe)"}
    """
    let url = URL(fileURLWithPath: statusPath)
    try? json.data(using: .utf8)?.write(to: url, options: .atomic)
    chmod(statusPath, 0o644)
}

func controlLoop() {
    let fd = socket(AF_INET, SOCK_STREAM, 0)
    if fd < 0 { return }
    var one: Int32 = 1
    setsockopt(fd, SOL_SOCKET, SO_REUSEADDR, &one, socklen_t(MemoryLayout<Int32>.size))
    var addr = sockaddr_in()
    addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
    addr.sin_family = sa_family_t(AF_INET)
    addr.sin_port = UInt16(8755).bigEndian
    addr.sin_addr.s_addr = inet_addr("127.0.0.1")
    let bound = withUnsafePointer(to: &addr) { ptr -> Int32 in
        ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
            bind(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))
        }
    }
    if bound != 0 || listen(fd, 4) != 0 {
        state = "error"
        detail = "control port 8755 is already in use"
        writeStatus()
        stopFlag = 1
        close(fd)
        return
    }
    var tv = timeval(tv_sec: 1, tv_usec: 0)
    setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))
    while stopFlag == 0 {
        var clientAddr = sockaddr_in()
        var len = socklen_t(MemoryLayout<sockaddr_in>.size)
        let cfd = withUnsafeMutablePointer(to: &clientAddr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                accept(fd, sap, &len)
            }
        }
        if cfd < 0 { continue }
        var buf = [UInt8](repeating: 0, count: 64)
        let n = buf.withUnsafeMutableBytes { raw -> Int in
            guard let base = raw.baseAddress else { return -1 }
            return Darwin.read(cfd, base, raw.count)
        }
        let text = n > 0 ? String(bytes: buf[0..<n], encoding: .utf8) ?? "" : ""
        if text.hasPrefix("STOP") {
            let reply = Array("OK\n".utf8)
            reply.withUnsafeBytes { raw in
                if let base = raw.baseAddress { _ = Darwin.write(cfd, base, raw.count) }
            }
            close(cfd)
            gracefulStop(reason: "control STOP")
            return
        }
        let reply = Array("OK\n".utf8)
        reply.withUnsafeBytes { raw in
            if let base = raw.baseAddress { _ = Darwin.write(cfd, base, raw.count) }
        }
        close(cfd)
    }
    close(fd)
}

writeStatus()

let routeLock = NSLock()
var keeper: RouteKeeper?

func installRoutes() throws -> RouteKeeper {
    routeLock.lock()
    defer { routeLock.unlock() }
    guard !isGracefulStopping() else { throw LinkError.message("Stopping") }
    let routes = RouteKeeper(tunnel: try Utun.open(), dnsMode: dnsMode)
    keeper = routes
    try routes.install()
    return routes
}

func teardownRoutes() {
    routeLock.lock()
    defer { routeLock.unlock() }
    keeper?.restore()
    keeper = nil
}

let stopLock = NSLock()
var stopStarted = false
let ackLock = NSLock()
var disconnectAcked = false
let shutdownStateLock = NSLock()
var gracefulStopping = false
var pauseIngest = false

func isGracefulStopping() -> Bool {
    shutdownStateLock.lock()
    defer { shutdownStateLock.unlock() }
    return gracefulStopping
}

func shouldPauseIngest() -> Bool {
    shutdownStateLock.lock()
    defer { shutdownStateLock.unlock() }
    return pauseIngest
}

func noteDisconnectAck() {
    ackLock.lock()
    disconnectAcked = true
    ackLock.unlock()
}

func gracefulStop(reason: String, notifyPhone: Bool = true) {
    stopLock.lock()
    if stopStarted {
        stopLock.unlock()
        return
    }
    stopStarted = true
    stopLock.unlock()
    shutdownStateLock.lock()
    gracefulStopping = true
    pauseIngest = true
    shutdownStateLock.unlock()
    stopFlag = 1
    logTun("SIGTERM caught via \(reason). Writing MSG_DISCONNECT before USB close.")
    engineBox?.onDisconnectAck = { noteDisconnectAck() }
    linkLock.lock()
    let cur = activeLink
    linkLock.unlock()
    if notifyPhone, let aoa = cur as? AoaLink {
        do {
            let wrote = try aoa.writeFrame(type: SpefiProto.disconnect, id: 0, payload: [], timeoutMs: 250)
            logTun("MSG_DISCONNECT wrote \(wrote.bytes) bytes kr=0x\(String(UInt32(bitPattern: wrote.kr), radix: 16))")
            let deadline = Date().addingTimeInterval(0.15)
            while Date() < deadline {
                ackLock.lock()
                let got = disconnectAcked
                ackLock.unlock()
                if got {
                    logTun("MSG_DISCONNECT_ACK received")
                    break
                }
                usleep(4_000)
            }
        } catch {
            logTun("MSG_DISCONNECT write failed: \(error)")
        }
    } else if notifyPhone, let cur {
        try? cur.send(type: SpefiProto.disconnect, id: 0, payload: [])
        logTun("MSG_DISCONNECT sent on non-AOA link")
        usleep(150_000)
    } else if notifyPhone {
        logTun("MSG_DISCONNECT skipped, no active link")
    }
    engineBox?.requestStop()
    cur?.close()
    teardownRoutes()
    ifname = ""
    phoneLinked = false
    recvPct = 0
    recvMbps = 0.0
    state = "idle"
    detail = "Disconnected. Routes are removed by the helper."
    writeStatus()
    try? FileManager.default.removeItem(atPath: pidPath)
    exit(0)
}

let termSource = DispatchSource.makeSignalSource(signal: SIGTERM, queue: DispatchQueue.global(qos: .userInitiated))
termSource.setEventHandler { gracefulStop(reason: "SIGTERM") }
termSource.resume()
let intSource = DispatchSource.makeSignalSource(signal: SIGINT, queue: DispatchQueue.global(qos: .userInitiated))
intSource.setEventHandler { gracefulStop(reason: "SIGINT") }
intSource.resume()
Thread(block: controlLoop).start()

var reconnectFailures = 0
var crispHello = !useAdb
var retryManualReset = resetOnStart && !useAdb
logTun("spefi-tun started (useAdb=\(useAdb), resetOnStart=\(resetOnStart))")
try? "\(getpid())".write(toFile: pidPath, atomically: true, encoding: .utf8)
chmod(pidPath, 0o644)

while stopFlag == 0 {
    state = "connecting"
    recvPct = 0
    recvMbps = 0.0
    detail = useAdb
        ? "waiting for adb forward on 127.0.0.1:\(port)"
        : "USB accessory handshake (Spefi / Tether / 1)"
    writeStatus()
    var link: RelayLink?
    if useAdb {
        for _ in 0..<40 {
            if stopFlag != 0 { break }
            if let connected = try? FrameLink.connect(port: port) {
                linkLock.lock()
                activeLink = connected
                linkLock.unlock()
                do {
                    try connected.hello()
                    link = connected
                    break
                } catch {
                    connected.close()
                    detail = "\(error)"
                }
            }
            Thread.sleep(forTimeInterval: 0.5)
        }
    } else {
        if resetOnStart {
            resetOnStart = false
            crispHello = false
            detail = "resetting USB accessory pipe"
            logTun("manual USB reset requested")
            writeStatus()
            spefi_aoa_reset()
        }
        while stopFlag == 0 && link == nil {
            if reconnectFailures >= 2 {
                reconnectFailures = 0
                crispHello = false
                detail = "auto-resetting USB accessory pipe"
                logTun("auto-resetting USB accessory pipe after handshake failures")
                writeStatus()
                spefi_aoa_reset()
            }
            do {
                let connected = try AoaLink.connect()
                linkLock.lock()
                activeLink = connected
                linkLock.unlock()
                if stopFlag != 0 {
                    if !isGracefulStopping() { connected.close() }
                    break
                }
                let quick = crispHello
                let afterManualReset = retryManualReset
                retryManualReset = false
                do {
                    try connected.hello(ackTimeout: quick ? 1.4 : (afterManualReset ? 3 : 12))
                    crispHello = false
                    link = connected
                } catch {
                    connected.close()
                    linkLock.lock()
                    if activeLink === connected { activeLink = nil }
                    linkLock.unlock()
                    if quick || afterManualReset {
                        crispHello = false
                        detail = "waking the phone relay"
                        logTun("USB handshake failed\(afterManualReset ? " after manual reset" : ""): \(error); resetting USB to wake Android")
                        writeStatus()
                        if stopFlag == 0 { spefi_aoa_reset() }
                        continue
                    }
                    reconnectFailures += 1
                    detail = "\(error)"
                    logTun("hello failed (\(reconnectFailures)): \(error)")
                    writeStatus()
                    Thread.sleep(forTimeInterval: 0.6)
                }
            } catch {
                reconnectFailures += 1
                detail = "\(error)"
                logTun("connect failed (\(reconnectFailures)): \(error)")
                writeStatus()
                if stopFlag != 0 { break }
                Thread.sleep(forTimeInterval: 0.8)
            }
        }
    }
    guard let link, stopFlag == 0 else { break }

    let routes: RouteKeeper
    do {
        routes = try installRoutes()
    } catch {
        link.close()
        if isGracefulStopping() { break }
        state = "error"
        detail = "\(error)"
        writeStatus()
        teardownRoutes()
        break
    }

    let utun = routes.tunnel
    ifname = utun.name
    let engine = NatEngine(link: link, blockQuic: blockQuic)
    engine.onDisconnectAck = { noteDisconnectAck() }
    let dnsQueue = DispatchQueue(label: "dev.spefi.dns")
    engine.onDnsConfig = { [weak routes] carrier, servers in
        dnsQueue.async { [weak routes] in
            routes?.applyCarrierDNS(servers, carrier: carrier)
        }
    }
    engine.onOutgoingPacket = { _, ip in
        try? utun.writePacket(ip: ip)
    }
    engineBox = engine
    phoneLinked = true
    recvPct = 100
    recvMbps = 0.0
    reconnectFailures = 0
    logTun("session up on \(utun.name)")
    state = "up"
    detail = useAdb
        ? "routing through \(utun.name) via adb, Wi-Fi service not used"
        : "routing through \(utun.name) via AOA, Wi-Fi service not used"
    writeStatus()
    let pump = Thread { engine.pumpPhone() }
    pump.start()

    let upSince = Date()
    var lastStatusWrite = Date()
    var lastMeterAt = Date()
    var lastTelemetryAt = Date()
    var lastRxBytes: UInt64 = 0
    var lastPhoneTxBytes: UInt64 = 0
    var lastLoopNs = DispatchTime.now().uptimeNanoseconds
    var maxUtunGapMs = 0.0
    let isoFormatter = ISO8601DateFormatter()

    while stopFlag == 0 && !engine.linkDead {
        let readStartNs = DispatchTime.now().uptimeNanoseconds
        let gapMs = Double(readStartNs &- lastLoopNs) / 1_000_000.0
        if gapMs > maxUtunGapMs && gapMs < 5000 { maxUtunGapMs = gapMs }
        do {
            if let packet = try utun.readPacket(), !shouldPauseIngest() {
                engine.ingest(ip: packet.ip)
            }
        } catch {
            if !isGracefulStopping() {
                logTun("drop: \(error)")
            }
            break
        }
        lastLoopNs = DispatchTime.now().uptimeNanoseconds
        let now = Date()
        let quiet = now.timeIntervalSince(engine.lastPong)
        let missed = engine.sawPong ? quiet > 30 : now.timeIntervalSince(upSince) > 30
        if missed && !isGracefulStopping() {
            detail = "keepalive missed, reconnecting"
            logTun("drop: keepalive missed (sawPong=\(engine.sawPong), quiet=\(Int(quiet))s, flows=\(engine.flowCount))")
            engine.requestStop()
            break
        }
        if now.timeIntervalSince(lastTelemetryAt) >= 1.0 {
            lastTelemetryAt = now
            let t = engine.takeTelemetryInterval()
            let w = link.takeWriteLatencyStats()
            let safeCarrier = engine.carrierName.replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "\"", with: "\\\"")
            let ts = isoFormatter.string(from: now)
            let phoneJson = t.hasPhoneTelemetry
                ? "{\"udpRt\":\(t.phoneUdpRt),\"udpBulk\":\(t.phoneUdpBulk),\"udpDrop\":\(t.phoneUdpDrop),\"writerWaitMaxMs\":\(t.phoneWriterWaitMaxMs),\"usbWriteMaxMs\":\(t.phoneUsbWriteMaxMs)}"
                : "null"
            let line = String(
                format: "{\"ts\":\"%@\",\"carrier\":\"%@\",\"recvMbps\":%.1f,\"usbRttMs\":{\"p50\":%.2f,\"p95\":%.2f,\"max\":%.2f},\"aoaWriteMs\":{\"p95\":%.2f,\"max\":%.2f,\"udpDrops\":%u},\"utunReadGapMs\":{\"max\":%.1f},\"udp\":{\"txPkts\":%u,\"rxPkts\":%u,\"rxJitterMaxMs\":%.2f,\"flows\":%d},\"tcp\":{\"txBytes\":%llu,\"rxBytes\":%llu,\"flows\":%d},\"phone\":%@}",
                ts, safeCarrier, recvMbps,
                t.usbRttP50Ms, t.usbRttP95Ms, t.usbRttMaxMs,
                w.p95Ms, w.maxMs, w.udpDrops,
                maxUtunGapMs,
                t.udpTxPkts, t.udpRxPkts, t.udpRxJitterMaxMs, t.udpFlows,
                t.tcpTxBytes, t.tcpRxBytes, t.tcpFlows,
                phoneJson
            )
            appendTelemetry(line)
            maxUtunGapMs = 0.0
        }
        let meterElapsed = now.timeIntervalSince(lastMeterAt)
        if meterElapsed >= 5.0 {
            let snap = engine.metricsSnapshot()
            let deltaRx = snap.rxBytes >= lastRxBytes ? (snap.rxBytes - lastRxBytes) : 0
            let deltaTx = snap.phoneTxBytes >= lastPhoneTxBytes ? (snap.phoneTxBytes - lastPhoneTxBytes) : 0
            recvMbps = (Double(deltaRx) * 8.0) / (meterElapsed * 1_000_000.0)
            if deltaTx > 0 {
                recvPct = min(100, Int((Double(deltaRx) * 100.0 / Double(deltaTx)).rounded()))
            } else if deltaRx > 0 {
                recvPct = 100
            } else {
                recvPct = 100
            }
            lastRxBytes = snap.rxBytes
            lastPhoneTxBytes = snap.phoneTxBytes
            lastMeterAt = now
            writeStatus()
            lastStatusWrite = now
        } else if now.timeIntervalSince(lastStatusWrite) >= 0.5 {
            writeStatus()
            lastStatusWrite = now
        }
    }
    if isGracefulStopping() {
        while true { Thread.sleep(forTimeInterval: 0.25) }
    }
    engine.requestStop()
    let joinDeadline = Date().addingTimeInterval(2.0)
    while !pump.isFinished && Date() < joinDeadline { Thread.sleep(forTimeInterval: 0.01) }
    teardownRoutes()
    engineBox = nil
    ifname = ""
    phoneLinked = false
    linkLock.lock()
    activeLink = nil
    linkLock.unlock()
    if stopFlag != 0 { break }
    recvPct = 0
    recvMbps = 0.0
    if engine.linkDead { logTun("drop: linkDead (flows=\(engine.flowCount), err=\(engine.lastError))") }
    reconnectFailures = 2
    state = "reconnecting"
    detail = "relay dropped, routes removed until it returns"
    writeStatus()
    Thread.sleep(forTimeInterval: 0.4)
}

phoneLinked = false
recvPct = 0
recvMbps = 0.0
if isGracefulStopping() {
    while true { Thread.sleep(forTimeInterval: 0.25) }
}
stopLock.lock()
if stopStarted {
    stopLock.unlock()
    while true { Thread.sleep(forTimeInterval: 0.25) }
}
stopStarted = true
stopLock.unlock()
state = "stopping"
detail = stopFlag != 0 ? "routes restored" : detail
writeStatus()
teardownRoutes()
try? FileManager.default.removeItem(atPath: pidPath)
if stopFlag != 0 {
    try? FileManager.default.removeItem(atPath: statusPath)
}
exit(stopFlag != 0 ? 0 : 1)
