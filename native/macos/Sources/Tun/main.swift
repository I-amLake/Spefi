import Darwin
import Foundation

// Opened as root by the menu bar app. Default link is AOA bulk interface 0.
// `--adb` keeps the localhost TCP fallback. Routes stay down until HELLO_ACK
// and come down as soon as the USB read fails.

var stopFlag: Int32 = 0
signal(SIGPIPE, SIG_IGN)
signal(SIGTERM, { _ in stopFlag = 1 })
signal(SIGINT, { _ in stopFlag = 1 })

if geteuid() != 0 {
    fputs("spefi-tun must run as root to open a utun interface\n", stderr)
    exit(2)
}

var port = SpefiProto.port
var useAdb = false
var index = 1
while index < CommandLine.arguments.count {
    let arg = CommandLine.arguments[index]
    if arg == "--port", index + 1 < CommandLine.arguments.count {
        port = UInt16(CommandLine.arguments[index + 1]) ?? port
        index += 2
    } else if arg == "--adb" {
        useAdb = true
        index += 1
    } else {
        index += 1
    }
}

let statusPath = "/tmp/spefi-status.json"
var state = "starting"
var detail = "opening utun"
var ifname = ""
var engineBox: NatEngine?

func writeStatus() {
    let flows = engineBox?.flowCount ?? 0
    let pongAgo: Int
    if let engine = engineBox {
        pongAgo = Int(Date().timeIntervalSince(engine.lastPong) * 1000)
    } else {
        pongAgo = -1
    }
    let safe = detail.replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "\"", with: "\\\"")
    let json = """
    {"pid":\(getpid()),"state":"\(state)","ifname":"\(ifname)","flows":\(flows),"lastPongAgoMs":\(pongAgo),"detail":"\(safe)"}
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
        }
        let reply = Array("OK\n".utf8)
        _ = reply.withUnsafeBytes { raw in
            if let base = raw.baseAddress { Darwin.write(cfd, base, raw.count) }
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

while stopFlag == 0 {
    state = "connecting"
    detail = useAdb
        ? "waiting for adb forward on 127.0.0.1:\(port)"
        : "USB accessory handshake (Spefi / Tether / 1)"
    writeStatus()
    var link: RelayLink?
    if useAdb {
        for _ in 0..<40 {
            if stopFlag != 0 { break }
            if let connected = try? FrameLink.connect(port: port) {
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
        while stopFlag == 0 && link == nil {
            do {
                let connected = try AoaLink.connect()
                do {
                    try connected.hello()
                    link = connected
                } catch {
                    connected.close()
                    detail = "\(error)"
                    writeStatus()
                    Thread.sleep(forTimeInterval: 0.6)
                }
            } catch {
                detail = "\(error)"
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
    state = "up"
    detail = useAdb
        ? "routing through \(utun.name) via adb, Wi-Fi service not used"
        : "routing through \(utun.name) via AOA, Wi-Fi service not used"
    writeStatus()
    let pump = Thread { engine.pumpPhone() }
    pump.start()

    let upSince = Date()
    while stopFlag == 0 && !engine.linkDead {
        if let packet = utun.readPacket() {
            engine.ingest(ip: packet.ip)
        }
        let quiet = Date().timeIntervalSince(engine.lastPong)
        let missed = engine.sawPong ? quiet > 8 : Date().timeIntervalSince(upSince) > 8
        if missed {
            detail = "keepalive missed, reconnecting"
            engine.requestStop()
            break
        }
        writeStatus()
    }
    engine.requestStop()
    pump.join()
    teardownRoutes()
    engineBox = nil
    if stopFlag != 0 { break }
    state = "reconnecting"
    detail = "relay dropped, routes removed until it returns"
    writeStatus()
    Thread.sleep(forTimeInterval: 0.4)
}

state = "stopping"
detail = stopFlag != 0 ? "routes restored" : detail
writeStatus()
teardownRoutes()
utun.closeFd()
if stopFlag != 0 {
    try? FileManager.default.removeItem(atPath: statusPath)
}
exit(stopFlag != 0 ? 0 : 1)
