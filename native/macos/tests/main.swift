import Foundation

let started = DispatchSemaphore(value: 0)
let release = DispatchSemaphore(value: 0)
let sent = DispatchSemaphore(value: 0)
var written = [UInt8]()

func spefi_aoa_connect(_ dev: inout OpaquePointer?, _ err: UnsafeMutablePointer<CChar>?, _ size: Int32) -> Int32 {
    dev = OpaquePointer(bitPattern: 1)
    return 0
}
func spefi_aoa_close(_ dev: OpaquePointer) {}
func spefi_aoa_read(_ dev: OpaquePointer, _ buf: UnsafeMutableRawPointer, _ n: Int32, _ ms: Int32) -> Int32 { 0 }
func spefi_aoa_last_kr(_ dev: OpaquePointer) -> Int32 { 0 }
func spefi_aoa_write(_ dev: OpaquePointer, _ buf: UnsafeRawPointer, _ n: Int32, _ ms: Int32) -> Int32 {
    var bytes = Array(UnsafeRawBufferPointer(start: buf, count: Int(n)))
    if let frame = try? takeFrame(from: &bytes), frame.type == SpefiProto.ping {
        started.signal()
        precondition(release.wait(timeout: .now() + 3) == .success)
        return n
    }
    bytes = Array(UnsafeRawBufferPointer(start: buf, count: Int(n)))
    while let frame = try! takeFrame(from: &bytes) { written.append(frame.type) }
    sent.signal()
    return n
}
let link = try AoaLink.connect()
try link.send(type: SpefiProto.ping, id: 0, payload: [], priority: .control)
precondition(started.wait(timeout: .now() + 3) == .success)
try link.send(type: SpefiProto.tcpData, id: 10, payload: [1,2,3], priority: .bulk)
try link.send(type: SpefiProto.tcpClose, id: 10, payload: [0], priority: .control)
release.signal()
precondition(sent.wait(timeout: .now() + 3) == .success)
link.close()
precondition(written == [SpefiProto.tcpData, SpefiProto.tcpClose], "FIN overtook queued TCP data")

func logTun(_ message: String) {}

var udp = UdpPriority()
let start: UInt64 = 1_000_000_000
for _ in 0..<374 { precondition(udp.isRealtime(port: 443, bytes: 1400, now: start)) }
precondition(!udp.isRealtime(port: 443, bytes: 1400, now: start + 990_000_000))
precondition(udp.isRealtime(port: 53, bytes: 4000, now: start + 990_000_000))
precondition(udp.isRealtime(port: 443, bytes: 1400, now: start + 1_032_000_000))
precondition(!udp.isRealtime(port: 443, bytes: 1500, now: start + 1_032_000_000))

var inbox = FrameBuffer()
let wire = (1...1000).flatMap {
    encodeFrame(type: SpefiProto.udpData, id: UInt32($0), payload: Array(repeating: 7, count: 55))
}
var wanted: UInt32 = 1
for start in stride(from: 0, to: wire.count, by: 511) {
    inbox.append(wire[start..<min(start + 511, wire.count)])
    while let frame = try inbox.takeFrame() {
        precondition(frame.id == wanted && frame.payload == Array(repeating: 7, count: 55))
        wanted += 1
    }
}
precondition(wanted == 1001 && inbox.availableBytes == 0)
precondition(RouteKeeper.canonicalIP("2001:4860:4860::8888") ==
             RouteKeeper.canonicalIP("2001:4860:4860:0:0:0:0:8888"))

final class PongLink: RelayLink {
    let extended: Bool
    var ping: [UInt8] = []
    var served = false
    init(extended: Bool) { self.extended = extended }
    func hello() throws {}
    func close() {}
    func waitReadable(ms: Int32) -> Bool { true }
    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        if type == SpefiProto.ping { ping = payload }
    }
    func recv() throws -> Frame {
        guard !served else { throw LinkError.message("test complete") }
        served = true
        var payload: [UInt8] = [0,0,0,0,0,0,0,55]
        if extended { payload += ping + [0,0,0,9] + [UInt8](repeating: 0, count: 16) }
        return Frame(type: SpefiProto.pong, id: 0, payload: payload)
    }
}
for extended in [false, true] {
    let engine = NatEngine(link: PongLink(extended: extended))
    engine.pumpPhone()
    let telemetry = engine.takeTelemetryInterval()
    precondition(engine.sawPong && engine.metricsSnapshot().phoneTxBytes == 55)
    precondition(telemetry.hasPhoneTelemetry == extended)
    precondition((telemetry.usbRttP95Ms != nil) == extended)
    precondition(telemetry.phoneUdpRt == (extended ? 9 : 0))
}
print("Passed TCP ordering, UDP demotion and DNS priority, split framing, IPv6 DNS, and legacy/extended PONG.")
