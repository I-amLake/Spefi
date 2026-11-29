import Darwin
import Foundation

var stopFlag: Int32 = 0
signal(SIGPIPE, SIG_IGN)
signal(SIGTERM, { _ in stopFlag = 1 })
signal(SIGINT, { _ in stopFlag = 1 })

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
var index = 1
while index < CommandLine.arguments.count {
    let arg = CommandLine.arguments[index]
    if arg == "--port", index + 1 < CommandLine.arguments.count {
        port = UInt16(CommandLine.arguments[index + 1]) ?? port
        index += 2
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
var state = "starting"
var detail = "opening utun"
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
    let mbpsStr = String(format: "%.1f", recvMbps)
    let linkedStr = phoneLinked ? "true" : "false"
    let json = """
    {"pid":\(getpid()),"state":"\(state)","ifname":"\(ifname)","flows":\(flows),"lastPongAgoMs":\(pongAgo),"phoneLinked":\(linkedStr),"recvPct":\(recvPct),"recvMbps":\(mbpsStr),"detail":"\(safe)"}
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
            stopFlag = 1
            engineBox?.requestStop()
            linkLock.lock()
            let cur = activeLink
            activeLink = nil
            linkLock.unlock()
            cur?.close()
        }
        let reply = Array("OK\n".utf8)
        reply.withUnsafeBytes { raw in
            if let base = raw.baseAddress { _ = Darwin.write(cfd, base, raw.count) }
        }
        close(cfd)
    }
    close(fd)
}

let utun: Utun
do {
    utun = try Utun.open()
    ifname = utun.name
} catch {
    state = "error"
    detail = "\(error)"
    writeStatus()
    fputs("\(detail)\n", stderr)
    exit(1)
}

Thread(block: controlLoop).start()
writeStatus()

var keeper: RouteKeeper?
func teardownRoutes() {
    keeper?.restore()
    keeper = nil
}

var reconnectFailures = 0
logTun("spefi-tun started (useAdb=\(useAdb), resetOnStart=\(resetOnStart))")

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
            detail = "resetting USB accessory pipe"
            logTun("manual USB reset requested")
            writeStatus()
            spefi_aoa_reset()
        }
        while stopFlag == 0 && link == nil {
            if reconnectFailures >= 2 {
                reconnectFailures = 0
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
                    connected.close()
                    break
                }
                do {
                    try connected.hello()
                    link = connected
                } catch {
                    connected.close()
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

    let routes = RouteKeeper(ifname: utun.name)
    do {
        try routes.install()
        keeper = routes
    } catch {
        link.close()
        state = "error"
        detail = "\(error)"
        writeStatus()
        teardownRoutes()
        break
    }

    let engine = NatEngine(link: link)
    let utunWrite = NSLock()
    engine.onOutgoingPacket = { _, ip in
        utunWrite.lock()
        try? utun.writePacket(ip: ip)
        utunWrite.unlock()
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
    var lastRxBytes: UInt64 = 0
    var lastPhoneTxBytes: UInt64 = 0

    while stopFlag == 0 && !engine.linkDead {
        if let packet = utun.readPacket() {
            engine.ingest(ip: packet.ip)
        }
        let now = Date()
        let quiet = now.timeIntervalSince(engine.lastPong)
        let missed = engine.sawPong ? quiet > 30 : now.timeIntervalSince(upSince) > 30
        if missed {
            detail = "keepalive missed, reconnecting"
            logTun("drop: keepalive missed (sawPong=\(engine.sawPong), quiet=\(Int(quiet))s, flows=\(engine.flowCount))")
            engine.requestStop()
            break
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
    engine.requestStop()
    let joinDeadline = Date().addingTimeInterval(2.0)
    while !pump.isFinished && Date() < joinDeadline { Thread.sleep(forTimeInterval: 0.01) }
    teardownRoutes()
    engineBox = nil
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
state = "stopping"
detail = stopFlag != 0 ? "routes restored" : detail
writeStatus()
teardownRoutes()
utun.closeFd()
if stopFlag != 0 {
    try? FileManager.default.removeItem(atPath: statusPath)
}
exit(stopFlag != 0 ? 0 : 1)
