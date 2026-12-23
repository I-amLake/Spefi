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

let lifecycle = HelperState()
var stopFlag: Int32 { lifecycle.stopping ? 1 : 0 }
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

var launchId = ""
var port = SpefiProto.port
var useAdb = false
var resetOnStart = false
var dnsMode = "carrier"
var blockQuic = false
var index = 1
while index < CommandLine.arguments.count {
    let arg = CommandLine.arguments[index]
    if arg == "--launch-id", index + 1 < CommandLine.arguments.count {
        let token = CommandLine.arguments[index + 1]
        guard token.utf8.count == 36, let uuid = UUID(uuidString: token) else { exit(2) }
        launchId = uuid.uuidString
        index += 2
    } else if arg == "--port", index + 1 < CommandLine.arguments.count {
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
let telemetryPath = "/tmp/spefi-telemetry.jsonl"

let telemetryQueue = DispatchQueue(label: "dev.spefi.telemetry", qos: .utility)
let telemetrySlot = DispatchSemaphore(value: 1)

func logTun(_ msg: String) {
    // --stop can log before the helper's other top-level constants initialize.
    let ts = ISO8601DateFormatter().string(from: Date())
    BoundedLog.append("[\(ts)] \(msg)", path: "/tmp/spefi-tun.log", limit: 200_000)
}

var recovery = AoaRecovery()
var state = "starting"
var detail = "starting relay"
var ifname = ""
var phoneLinked = false
var recvPct = 0
var recvMbps = 0.0
var engineBox: NatEngine?
let linkLock = NSLock()
var activeLink: RelayLink?
let statusLock = NSLock()

func writeStatus(allowDuringShutdown: Bool = false) {
    statusLock.lock()
    defer { statusLock.unlock() }
    if !allowDuringShutdown && isGracefulStopping() { return }
    // Normal status is owned by the main loop. Shutdown publishes a fixed
    // snapshot so it never races the main loop's meter and engine mutations.
    if allowDuringShutdown {
        storeStatus("""
        {"launchId":"\(launchId)","pid":\(getpid()),"state":"idle","phoneLinked":false,"flows":0,"detail":"Disconnected. Routes are removed by the helper."}
        """)
        return
    }
    let frequent = recovery.frequentDrops(now: ProcessInfo.processInfo.systemUptime)
    let generation = lifecycle.generation
    let fast = lifecycle.canRestart ? "true" : "false"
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
    let rtt = phoneLinked && state == "up" ? engineBox?.usbRttMs : nil
    let rttStr = rtt.map { String($0) } ?? "null"
    let linkedStr = phoneLinked ? "true" : "false"
    let json = """
    {"launchId":"\(launchId)","sessionGen":\(generation),"frequentUsbDrops":\(frequent),"fastRestart":\(fast),"pid":\(getpid()),"state":"\(state)","ifname":"\(ifname)","carrier":"\(safeCarrier)","flows":\(flows),"lastPongAgoMs":\(pongAgo),"phoneLinked":\(linkedStr),"usbRttMs":\(rttStr),"recvPct":\(recvPct),"recvMbps":\(mbpsStr),"detail":"\(safe)"}
    """
    storeStatus(json)
}

func storeStatus(_ json: String) {
    let url = URL(fileURLWithPath: statusPath)
    try? json.data(using: .utf8)?.write(to: url, options: .atomic)
    chmod(statusPath, 0o644)
}

func openControl() -> Int32 {
    let fd = socket(AF_INET, SOCK_STREAM, 0)
    if fd < 0 { return -1 }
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
        close(fd)
        return -1
    }
    return fd
}

func controlLoop(_ fd: Int32) {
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
        setsockopt(cfd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))
        var buf = [UInt8](repeating: 0, count: 64)
        var n = 0
        let end = ProcessInfo.processInfo.systemUptime + 1
        while n < buf.count && ProcessInfo.processInfo.systemUptime < end {
            let count = buf.withUnsafeMutableBytes { raw in
                Darwin.read(cfd, raw.baseAddress!.advanced(by: n), raw.count - n)
            }
            if count <= 0 { break }
            n += count
            if buf[n - 1] == 10 { break }
        }
        let text = n > 0 ? String(bytes: buf[0..<n], encoding: .utf8) ?? "" : ""
        if text == "STOP\n" {
            let reply = Array("OK\n".utf8)
            reply.withUnsafeBytes { raw in
                if let base = raw.baseAddress { _ = Darwin.write(cfd, base, raw.count) }
            }
            close(cfd)
            gracefulStop(reason: "control STOP")
            return
        }
        let accepted = text == "RESTART \(launchId)\n" && !launchId.isEmpty && lifecycle.requestRestart()
        let reply = Array((accepted ? "OK\n" : "NO\n").utf8)
        reply.withUnsafeBytes { raw in
            if let base = raw.baseAddress { _ = Darwin.write(cfd, base, raw.count) }
        }
        close(cfd)
    }
    close(fd)
}

let routeLifetime = RouteLifetime<RouteKeeper> { $0.restore() }
let dnsQueue = DispatchQueue(label: "dev.spefi.dns")

func installRoutes() throws -> (RouteKeeper, Bool) {
    try routeLifetime.acquire(stopping: isGracefulStopping) {
        let routes = RouteKeeper(tunnel: try Utun.open(), dnsMode: dnsMode)
        do {
            try routes.install()
            return routes
        } catch {
            routes.restore()
            throw error
        }
    }
}

func teardownRoutes() { routeLifetime.teardown() }

let stopLock = NSLock()
var stopStarted = false
let ackLock = NSLock()
var disconnectAcked = false
func isGracefulStopping() -> Bool { lifecycle.stopping }

func awaitShutdown() -> Never {
    // The shutdown owner exits the process after restoring routes.
    let done = DispatchSemaphore(value: 0)
    while true { done.wait() }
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
    statusLock.lock()
    lifecycle.beginStop()
    statusLock.unlock()
    logTun("SIGTERM caught via \(reason). Writing MSG_DISCONNECT before USB close.")
    linkLock.lock()
    let cur = activeLink
    linkLock.unlock()
    let clean = HelperShutdown.finish(restore: teardownRoutes, notify: {
        if notifyPhone, let aoa = cur as? AoaLink {
            do {
                let wrote = try aoa.writeFrame(type: SpefiProto.disconnect, id: 0, payload: [], timeoutMs: 250)
                logTun("MSG_DISCONNECT wrote \(wrote.bytes) bytes kr=0x\(String(UInt32(bitPattern: wrote.kr), radix: 16))")
                let deadline = DispatchTime.now() + .milliseconds(150)
                while DispatchTime.now() < deadline {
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
    }, close: { cur?.close() })
    if !clean { logTun("forced exit: USB shutdown incomplete after network cleanup") }
    writeStatus(allowDuringShutdown: true)
    try? FileManager.default.removeItem(atPath: pidPath)
    if !clean { _exit(0) }
    exit(0)
}

let controlFD = openControl()
guard controlFD >= 0 else {
    fputs("Spefi control port unavailable\n", stderr)
    exit(1)
}
writeStatus()
let termSource = DispatchSource.makeSignalSource(signal: SIGTERM, queue: DispatchQueue.global(qos: .userInitiated))
termSource.setEventHandler { gracefulStop(reason: "SIGTERM") }
termSource.resume()
let intSource = DispatchSource.makeSignalSource(signal: SIGINT, queue: DispatchQueue.global(qos: .userInitiated))
intSource.setEventHandler { gracefulStop(reason: "SIGINT") }
intSource.resume()

logTun("spefi-tun started (useAdb=\(useAdb), resetOnStart=\(resetOnStart))")
try? "\(getpid())".write(toFile: pidPath, atomically: true, encoding: .utf8)
chmod(pidPath, 0o644)
Thread { controlLoop(controlFD) }.start()

enum SessionExit {
    case refresh(UInt32)
    case interrupted(UInt32, [(UInt8, [UInt8])])
    case closed
}

// Only this loop consumes utun packets. A new reader can start only after
// its predecessor exits and a fresh HELLO nonce has been acknowledged.
func runSession(_ link: RelayLink, _ routes: RouteKeeper, _ firstID: UInt32,
                _ dnsQueue: DispatchQueue) -> SessionExit {
    let utun = routes.tunnel
    ifname = utun.name
    let engine = NatEngine(link: link, blockQuic: blockQuic, initialFlowId: firstID)
    engine.onDisconnectAck = { noteDisconnectAck() }
    engine.onDnsConfig = { [weak routes] carrier, servers in
        dnsQueue.async { [weak routes] in
            routes?.applyCarrierDNS(servers, carrier: carrier)
        }
    }
    engine.onOutgoingPacket = { _, ip in
        try? utun.writePacket(ip: ip)
    }
    let pump = Thread { engine.pumpPhone() }
    guard lifecycle.publish(fast: (link as? AoaLink)?.supportsRestart == true, start: {
        engineBox = engine
        pump.start()
    }) else { awaitShutdown() }
    phoneLinked = true
    recvPct = 100
    recvMbps = 0.0
    recovery.connected()
    logTun("session up on \(utun.name)")
    state = "up"
    detail = useAdb
        ? "routing through \(utun.name) via adb, Wi-Fi service not used"
        : "routing through \(utun.name) via AOA, Wi-Fi service not used"
    writeStatus()

    let upSince = Date()
    var lastStatusWrite = Date()
    var lastMeterAt = Date()
    var lastTelemetryAt = Date()
    var lastRxBytes: UInt64 = 0
    var lastPhoneTxBytes: UInt64 = 0
    var lastLoopNs = DispatchTime.now().uptimeNanoseconds
    var maxUtunGapMs = 0.0
    let isoFormatter = ISO8601DateFormatter()

    var transportFailure = true
    while stopFlag == 0 && !engine.linkDead {
        if lifecycle.takeRestart(), let usb = link as? AoaLink {
            transportFailure = false
            state = "restarting"
            phoneLinked = false
            detail = "Restarting USB session…"
            writeStatus()
            engine.pauseForRestart()
            let until = ProcessInfo.processInfo.systemUptime + 0.6
            while !pump.isFinished && ProcessInfo.processInfo.systemUptime < until { usleep(2_000) }
            if isGracefulStopping() { awaitShutdown() }
            if pump.isFinished {
                let next = engine.retireFlows()
                do {
                    try usb.restartSession()
                    logTun("USB session refreshed without re-enumeration")
                    return .refresh(next)
                } catch {
                    logTun("Session refresh failed: \(error)")
                }
            }
            break
        }
        let readStartNs = DispatchTime.now().uptimeNanoseconds
        let gapMs = Double(readStartNs &- lastLoopNs) / 1_000_000.0
        if gapMs > maxUtunGapMs && gapMs < 5000 { maxUtunGapMs = gapMs }
        do {
            if let packet = try utun.readPacket(), !lifecycle.paused {
                engine.ingest(ip: packet.ip)
            }
        } catch {
            if !isGracefulStopping() {
                transportFailure = false
                logTun("drop: \(error)")
            }
            break
        }
        lastLoopNs = DispatchTime.now().uptimeNanoseconds
        let now = Date()
        let quiet = now.timeIntervalSince(engine.lastPong)
        let missed = engine.sawPong ? quiet > 30 : now.timeIntervalSince(upSince) > 30
        if missed && !isGracefulStopping() {
            transportFailure = false
            detail = "keepalive missed, reconnecting"
            logTun("drop: keepalive missed (sawPong=\(engine.sawPong), quiet=\(Int(quiet))s, flows=\(engine.flowCount))")
            engine.requestStop()
            break
        }
        if now.timeIntervalSince(lastTelemetryAt) >= 1.0 {
            lastTelemetryAt = now
            let t = engine.takeTelemetryInterval()
            let w = link.takeWriteLatencyStats()
            if telemetrySlot.wait(timeout: .now()) == .success {
                let row: [String: Any] = [
                    "ts": isoFormatter.string(from: now), "carrier": engine.carrierName, "recvMbps": recvMbps,
                    "usbRttMs": ["p50": t.usbRttP50Ms as Any, "p95": t.usbRttP95Ms as Any, "max": t.usbRttMaxMs as Any],
                    "aoaWriteMs": ["p95": (w.maxMs > 0 ? w.p95Ms : nil) as Any,
                                   "max": (w.maxMs > 0 ? w.maxMs : nil) as Any, "udpDrops": w.udpDrops],
                    "utunReadGapMs": ["max": maxUtunGapMs],
                    "udp": ["txPkts": t.udpTxPkts, "rxPkts": t.udpRxPkts,
                            "rxJitterMaxMs": t.udpRxJitterMaxMs, "flows": t.udpFlows],
                    "tcp": ["txBytes": t.tcpTxBytes, "rxBytes": t.tcpRxBytes, "flows": t.tcpFlows],
                    "phone": t.phoneFields as Any,
                ]
                telemetryQueue.async {
                    defer { telemetrySlot.signal() }
                    guard let data = try? JSONSerialization.data(withJSONObject: row),
                          let line = String(data: data, encoding: .utf8) else { return }
                    BoundedLog.append(line, path: telemetryPath, limit: 512 * 1024)
                }
            }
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
        awaitShutdown()
    }
    lifecycle.retire()
    let hold = transportFailure && link is AoaLink && engine.linkDead
    if hold {
        // Arm before closing USB. Discovery and native writes can block longer
        // than the grace period, and must never delay returning to Wi-Fi.
        routeLifetime.hold(until: .now() + AoaRecovery.routeGrace)
        recovery.unexpectedDrop(now: ProcessInfo.processInfo.systemUptime)
        logTun("USB interrupted, holding \(utun.name) for up to 6 s")
    }
    engine.requestStop()
    let joinDeadline = Date().addingTimeInterval(2.0)
    while !pump.isFinished && Date() < joinDeadline { Thread.sleep(forTimeInterval: 0.01) }
    if engine.linkDead { logTun("drop: linkDead (flows=\(engine.flowCount), err=\(engine.lastError))") }
    if hold && pump.isFinished {
        let (next, resets) = engine.drainFlows()
        return .interrupted(next, resets)
    }
    return .closed
}

var interrupted: (next: UInt32, resets: [(UInt8, [UInt8])])?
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
            recovery.requestReset()
            logTun("manual USB reset requested")
        }
        var resetAttempted = false
        while stopFlag == 0 && link == nil {
            let nowUptime = ProcessInfo.processInfo.systemUptime
            if recovery.canReset(now: nowUptime) {
                detail = "resetting USB accessory pipe"
                writeStatus()
                if stopFlag != 0 { break }
                var resetKr: Int32 = 0
                let result = spefi_aoa_reset(&resetKr)
                recovery.recordReset(now: ProcessInfo.processInfo.systemUptime, attempted: result != 0)
                if result == 1 {
                    resetAttempted = true
                    logTun("USB reset succeeded (re-enumerated 18d1:2d00)")
                } else if result == 0 {
                    logTun("USB reset skipped: no 18d1:2d00 accessory present")
                } else {
                    logTun("USB reset failed (kr=0x\(String(UInt32(bitPattern: resetKr), radix: 16)))")
                }
                if stopFlag != 0 { break }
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
                do {
                    try connected.hello()
                    link = connected
                } catch {
                    connected.close()
                    linkLock.lock()
                    if activeLink === connected { activeLink = nil }
                    linkLock.unlock()
                    if stopFlag != 0 { break }
                    let delay: TimeInterval
                    if let helloErr = error as? AoaHelloError {
                        delay = recovery.failedHello(helloErr, now: ProcessInfo.processInfo.systemUptime)
                        detail = resetAttempted
                            ? "Phone not responding. Tap Start sharing in Spefi on Android or reconnect the USB cable."
                            : helloErr.userDetail
                    } else {
                        delay = recovery.failedHandshake()
                        detail = "USB handshake failed. Retrying…"
                    }
                    logTun("hello failed: \(error)")
                    writeStatus()
                    Thread.sleep(forTimeInterval: delay)
                }
            } catch {
                if stopFlag != 0 { break }
                let delay: TimeInterval
                if let usbError = error as? AoaConnectError {
                    switch usbError.category {
                    case .accessoryUnavailable:
                        delay = recovery.failedHandshake()
                    case .switchFailed:
                        delay = recovery.failedScan()
                    case .absent:
                        delay = recovery.failedScan()
                    }
                } else {
                    delay = recovery.failedScan()
                }
                // Avoid identical status-file writes and log churn during fast scans.
                let message = "\(error)"
                if detail != message || delay > AoaRecovery.quickScan {
                    detail = message
                    logTun("connect failed: \(error)")
                    writeStatus()
                }
                Thread.sleep(forTimeInterval: delay)
            }
        }
    }
    guard let link, stopFlag == 0 else { break }

    let routes: RouteKeeper
    let reused: Bool
    do {
        (routes, reused) = try installRoutes()
    } catch {
        link.close()
        if isGracefulStopping() { break }
        state = "error"
        detail = "\(error)"
        writeStatus()
        teardownRoutes()
        break
    }

    if isGracefulStopping() { awaitShutdown() }
    var firstID: UInt32 = 1
    if reused, let previous = interrupted {
        firstID = previous.next
        // Only the original tunnel may receive resets for the retired TCP flows.
        for (_, packet) in previous.resets {
            if isGracefulStopping() { awaitShutdown() }
            try? routes.tunnel.writePacket(ip: packet)
        }
        logTun("USB returned, reused \(routes.tunnel.name) and retired \(previous.resets.count) TCP flows")
    }
    interrupted = nil
    sessions: while !isGracefulStopping() {
        switch runSession(link, routes, firstID, dnsQueue) {
        case .refresh(let next):
            firstID = next
        case .interrupted(let next, let resets):
            interrupted = (next, resets)
            break sessions
        case .closed:
            teardownRoutes()
            break sessions
        }
    }
    if isGracefulStopping() { awaitShutdown() }
    engineBox = nil
    ifname = ""
    phoneLinked = false
    linkLock.lock()
    activeLink = nil
    linkLock.unlock()
    if stopFlag != 0 { break }
    recvPct = 0
    recvMbps = 0.0
    recovery.requestReset()
    state = "reconnecting"
    detail = interrupted == nil ? "Relay dropped. Routes removed until it returns." : "USB interrupted. Reconnecting…"
    writeStatus()
    if interrupted == nil { Thread.sleep(forTimeInterval: 0.4) }
}

phoneLinked = false
recvPct = 0
recvMbps = 0.0
if isGracefulStopping() {
    awaitShutdown()
}
stopLock.lock()
if stopStarted {
    stopLock.unlock()
    awaitShutdown()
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
