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
var readFailure: Int32 = 0
var helloTimes = [TimeInterval]()
var ackOnHello: Int?
var echoId: UInt32?
var staleAck = false
func spefi_aoa_read(_ dev: OpaquePointer, _ buf: UnsafeMutableRawPointer, _ n: Int32, _ ms: Int32, _ kr: inout Int32) -> Int32 {
    kr = readFailure
    if kr != 0 { return -1 }
    guard !helloTimes.isEmpty else { return 0 }
    if helloTimes.count == ackOnHello {
        let id = staleAck ? 0 : (echoId ?? 0)
        staleAck = false
        let ack = encodeFrame(type: SpefiProto.helloAck, id: id, payload: [0, 1])
        precondition(ack.count <= n)
        ack.withUnsafeBytes { buf.copyMemory(from: $0.baseAddress!, byteCount: ack.count) }
        return Int32(ack.count)
    }
    Thread.sleep(forTimeInterval: Double(ms) / 1000)
    return 0
}
var injectedKr: Int32 = 0
var lastWriteTimeoutMs: Int32 = 0
var simulatedStallMs: Int32 = 0
var aborts = 0
var stallDisconnect = false
var ignoreAbort = false
var abortResult: Int32 = 0
let wedged = DispatchSemaphore(value: 0)
let unblock = DispatchSemaphore(value: 0)
func spefi_aoa_abort_write(_ dev: OpaquePointer) -> Int32 {
    aborts += 1
    if stallDisconnect {
        if !ignoreAbort { unblock.signal() }
        return abortResult
    }
    if aborts == 1 { release.signal() }
    return 0
}
func spefi_aoa_write(_ dev: OpaquePointer, _ buf: UnsafeRawPointer, _ n: Int32, _ ms: Int32, _ kr: inout Int32) -> Int32 {
    kr = injectedKr
    lastWriteTimeoutMs = ms
    if injectedKr != 0 { return -1 }
    var bytes = Array(UnsafeRawBufferPointer(start: buf, count: Int(n)))
    if stallDisconnect {
        wedged.signal()
        precondition(unblock.wait(timeout: .now() + 5) == .success)
        return -1
    }
    if let frame = try? takeFrame(from: &bytes), frame.type == SpefiProto.ping {
        started.signal()
        if simulatedStallMs > 0 {
            Thread.sleep(forTimeInterval: Double(min(ms, simulatedStallMs)) / 1000)
            if ms < simulatedStallMs {
                kr = Int32(bitPattern: 0xe0004051)
                return -1
            }
            return n
        }
        precondition(release.wait(timeout: .now() + 3) == .success)
        return n
    }
    bytes = Array(UnsafeRawBufferPointer(start: buf, count: Int(n)))
    while let frame = try! takeFrame(from: &bytes) {
        if frame.type == SpefiProto.hello { if echoId != nil { echoId = frame.id }; helloTimes.append(ProcessInfo.processInfo.systemUptime) }
        written.append(frame.type)
    }
    sent.signal()
    return n
}
let link = try AoaLink.connect()
try link.send(type: SpefiProto.ping, id: 0, payload: [], priority: .control)
precondition(started.wait(timeout: .now() + 3) == .success)
try link.send(type: SpefiProto.tcpData, id: 10, payload: [1,2,3], priority: .bulk)
try link.send(type: SpefiProto.tcpClose, id: 10, payload: [0], priority: .control)
precondition(lastWriteTimeoutMs > AoaLink.dataWriteTimeoutMs - 100 && lastWriteTimeoutMs <= AoaLink.dataWriteTimeoutMs)
release.signal()
precondition(sent.wait(timeout: .now() + 3) == .success)
link.close()
precondition(written == [SpefiProto.tcpData, SpefiProto.tcpClose], "FIN overtook queued TCP data")

func logTun(_ message: String) {}

precondition(aborts == 0)
// A single delayed transfer must complete once or fail the stream, never replay.
for budget: Int32 in [1500, 5000] {
    let stalled = try AoaLink.connect(dataWriteTimeoutMs: budget)
    simulatedStallMs = 2000
    try stalled.send(type: SpefiProto.ping, id: 0, payload: [])
    precondition(started.wait(timeout: .now() + 1) == .success)
    try stalled.send(type: SpefiProto.tcpData, id: 17, payload: [4], priority: .bulk)
    if budget == 1500 {
        precondition(sent.wait(timeout: .now() + 2.5) == .timedOut)
        precondition(stalled.waitReadable(ms: 1))
        do { _ = try stalled.recv(); fatalError("expected timeout") }
        catch { precondition("\(error)".contains("0xe0004051")) }
    } else {
        precondition(sent.wait(timeout: .now() + 3) == .success)
        precondition(written == [SpefiProto.tcpData, SpefiProto.tcpClose, SpefiProto.tcpData])
        precondition(!stalled.waitReadable(ms: 1))
    }
    stalled.close()
    simulatedStallMs = 0
    precondition(started.wait(timeout: .now()) == .timedOut)
    print("Passed simulated 2 s USB stall at \(budget) ms budget.")
}

let blockedWriter = try AoaLink.connect()
try blockedWriter.send(type: SpefiProto.ping, id: 0, payload: [])
precondition(started.wait(timeout: .now() + 1) == .success)
let closingAt = ProcessInfo.processInfo.systemUptime
blockedWriter.close()
blockedWriter.close()
precondition(aborts > 0 && ProcessInfo.processInfo.systemUptime - closingAt < 1)
let brokenRead = try AoaLink.connect()
readFailure = Int32(bitPattern: 0xe00002c0)
precondition(brokenRead.waitReadable(ms: 1))
do { _ = try brokenRead.recv(); fatalError("missing read failure") }
catch { precondition("\(error)".contains("USB read failed kr=0xe00002c0")) }
brokenRead.close()
readFailure = 0
let brokenWrite = try AoaLink.connect()
injectedKr = Int32(bitPattern: 0xe0004051)
try brokenWrite.send(type: SpefiProto.ping, id: 0, payload: [])
let endWait = Date().addingTimeInterval(1)
while !brokenWrite.waitReadable(ms: 1) && Date() < endWait { Thread.sleep(forTimeInterval: 0.001) }
do { _ = try brokenWrite.recv(); fatalError("missing write failure") }
catch { precondition("\(error)".contains("USB write failed bytes=-1 kr=0xe0004051")) }
brokenWrite.close()
injectedKr = 0
print("Passed blocked close, repeated close and directional USB failures.")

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

// A fast burst starts only after a real drop and does not spend the normal backoff.
var bounce = AoaRecovery()
bounce.unexpectedDrop(now: 100)
for now in [100.0, 100.175, 101.5, 102.999] {
    precondition(bounce.failedScan(now: now) == 0.175)
}
precondition(bounce.failedScan(now: 103) == 0.8)
precondition(bounce.failedScan(now: 104) == 1.6)
precondition(bounce.failedHandshake(now: 105) == 0.175)
precondition(bounce.failedHandshake(now: 105.2) == 1)
bounce.unexpectedDrop(now: 120)
bounce.connected()
precondition(bounce.failedScan(now: 121) == 0.8)
precondition(!bounce.frequentDrops(now: 121))
bounce.unexpectedDrop(now: 140)
precondition(bounce.frequentDrops(now: 190) && !bounce.frequentDrops(now: 190.01))

// A timer can expire even while the discovery thread is blocked. Neither
// a cancelled timer nor a repeated teardown may restore a newer session.
final class FakeRoutes {
    let restored = DispatchSemaphore(value: 0)
}
let lifetime = RouteLifetime<FakeRoutes> { $0.restored.signal() }
func acquireTestRoutes() throws -> (FakeRoutes, Bool) {
    try lifetime.acquire(stopping: { false }, create: FakeRoutes.init)
}
let (initial, wasHeld) = try acquireTestRoutes()
precondition(!wasHeld)
lifetime.hold(until: .now() + 0.20)
let (again, reused) = try acquireTestRoutes()
precondition(reused && initial === again)
lifetime.hold(until: .now() + 2)
precondition(initial.restored.wait(timeout: .now() + 0.30) == .timedOut)
lifetime.teardown()
lifetime.teardown()
precondition(initial.restored.wait(timeout: .now()) == .success)
precondition(initial.restored.wait(timeout: .now()) == .timedOut)
let (blocked, _) = try acquireTestRoutes()
lifetime.hold(until: .now() + 0.05)
precondition(blocked.restored.wait(timeout: .now() + 2) == .success)
let (fresh, reusedExpired) = try acquireTestRoutes()
precondition(!reusedExpired && fresh !== blocked)
lifetime.hold(until: .now() - 1)
let (late, lateReuse) = try acquireTestRoutes()
precondition(!lateReuse && late !== fresh)
do {
    _ = try lifetime.acquire(stopping: { true }, create: FakeRoutes.init)
    preconditionFailure("shutdown admitted a new route installation")
} catch {}
lifetime.teardown()
precondition(late.restored.wait(timeout: .now()) == .success)
print("Passed fast post-drop scan policy, repeated-drop hint, route reuse, expiry and immediate cleanup.")

// 1. Missing USB devices back off (0.8 -> 1.6 -> 2.4 -> 3.0s) without ever requesting a reset.
var recovery = AoaRecovery()
let expectedDelays: [TimeInterval] = [0.8, 1.6, 2.4, 3.0, 3.0]
for (idx, expected) in expectedDelays.enumerated() {
    precondition(!recovery.canReset(now: Double(idx)))
    let delay = recovery.failedScan()
    precondition(abs(delay - expected) < 0.001, "Expected scan backoff \(expected), got \(delay)")
}
precondition(!recovery.canReset(now: 60))

// 2. Quick first-failure requests an immediate reset; no-op reset (no accessory present) does NOT burn cooldown.
let quickDelay = recovery.failedHandshake(quick: true)
precondition(abs(quickDelay - 0.6) < 0.001)
precondition(recovery.canReset(now: 60))
recovery.recordReset(now: 60, attempted: false)
precondition(!recovery.canReset(now: 60))
_ = recovery.failedHandshake(quick: true)
precondition(recovery.canReset(now: 61), "No-op reset should not trigger 8s cooldown")

// 3. Real reset starts the 8s cooldown; subsequent handshake failures wait until cooldown elapses.
recovery.recordReset(now: 61, attempted: true)
precondition(!recovery.canReset(now: 61))
_ = recovery.failedHandshake()
precondition(!recovery.canReset(now: 62))
_ = recovery.failedHandshake()
precondition(!recovery.canReset(now: 68.5))
precondition(recovery.canReset(now: 69.0))
recovery.recordReset(now: 69.0, attempted: true)

// 4. Connected clears failure counters; post-drop requestReset() triggers once cooldown allows.
recovery.connected()
precondition(!recovery.canReset(now: 90))
recovery.requestReset()
precondition(recovery.canReset(now: 90))
print("Passed USB scan backoff, no-op reset handling, and reset cooldown.")

// A failed USB write must fail fast (<= helloWriteTimeoutMs) and trigger an
// immediate reset (0s delay) whenever cooldown allows.
for code: UInt32 in [0xe0004051, 0xe00002d6] {
    injectedKr = Int32(bitPattern: code)
    lastWriteTimeoutMs = 0
    let timedOut = try AoaLink.connect()
    var policy = AoaRecovery()
    do {
        try timedOut.hello()
        preconditionFailure("A failed HELLO write cannot establish a session")
    } catch let error as AoaHelloError {
        guard case .writeTimeout(let kr) = error, kr == code else { preconditionFailure("Wrong write error") }
        precondition(lastWriteTimeoutMs > 0 && lastWriteTimeoutMs <= AoaLink.helloWriteTimeoutMs,
                     "HELLO write timeout \(lastWriteTimeoutMs)ms exceeded \(AoaLink.helloWriteTimeoutMs)ms")
        let delay = policy.failedHello(error, now: 1)
        precondition(delay == 0 && policy.canReset(now: 1),
                     "Expected 0s delay before permitted reset on writeTimeout, got \(delay)")
        policy.recordReset(now: 1, attempted: true)
        let cooledDelay = policy.failedHello(error, now: 2)
        precondition(abs(cooledDelay - 0.6) < 0.001)
        precondition(!policy.canReset(now: 8.99) && policy.canReset(now: 9))
    }
    timedOut.close()
}
injectedKr = 0
// Non-timeout write errors should also reset immediately when cooldown permits.
var writeFailPolicy = AoaRecovery()
precondition(writeFailPolicy.failedHello(.writeFailed("pipe broken"), now: 1) == 0 && writeFailPolicy.canReset(now: 1))

// Android answers the third HELLO on the very same accessory pipe.
let opening = try AoaLink.connect()
ackOnHello = 3
try opening.hello()
precondition(helloTimes.count == 3 && !opening.supportsRestart)
for i in 1..<helloTimes.count {
    let spacing = helloTimes[i] - helloTimes[i-1]
    precondition(spacing >= 0.34 && spacing < 0.9)
}
print("Passed delayed USB ACK on third HELLO after \(helloTimes[2] - helloTimes[0]) seconds.")
opening.close()
ackOnHello = nil
helloTimes.removeAll()
let silent = try AoaLink.connect()
let began = ProcessInfo.processInfo.systemUptime
do {
    try silent.hello()
    preconditionFailure("A silent pipe cannot link")
} catch AoaHelloError.noAck {
    let elapsed = ProcessInfo.processInfo.systemUptime - began
    precondition(elapsed >= 2.49 && elapsed < 4 && helloTimes.count >= 5)
    var policy = AoaRecovery()
    let delay = policy.failedHello(.noAck, now: 10)
    precondition(delay == 0 && policy.canReset(now: 10))
    policy.recordReset(now: 10, attempted: true)
    _ = policy.failedHello(.noAck, now: 12.5)
    precondition(!policy.canReset(now: 12.5))
    policy.connected()
    precondition(!policy.canReset(now: 19))
    print("Passed USB write failures and clean no-ACK recovery after \(elapsed) seconds.")
}
silent.close()
helloTimes.removeAll()

let refreshed = try AoaLink.connect()
echoId = 0
ackOnHello = 1
try refreshed.hello()
precondition(refreshed.supportsRestart)
for i in 2...6 {
    let old = echoId
    staleAck = true
    ackOnHello = i
    try refreshed.restartSession()
    precondition(echoId != old && echoId != 0 && helloTimes.count == i)
}
ackOnHello = nil
do {
    try refreshed.restartSession()
    preconditionFailure("Missing ACK did not fail restart")
} catch AoaHelloError.noAck {
    precondition(helloTimes.count == 7)
}
refreshed.close()
let life = HelperState()
precondition(life.publish(fast: true) {} && life.generation == 1)
precondition(life.requestRestart() && !life.requestRestart())
precondition(life.takeRestart() && !life.takeRestart())
life.beginStop()
precondition(!life.publish(fast: true) { fatalError("late reader") })
precondition(!life.requestRestart())
print("Passed repeated nonce refresh, legacy peer, single-shot timeout and stop during restart.")

// Independent contiguous reference using the original wire pseudo-headers.
func reference(_ bytes: [UInt8]) -> UInt16 {
    var sum = 0
    for (i, byte) in bytes.enumerated() {
        sum += Int(byte) << (i % 2 == 0 ? 8 : 0)
    }
    while sum > 65535 { sum = (sum & 65535) + (sum >> 16) }
    return ~UInt16(sum)
}
for size in [0,1,2,3,19,20,21,127,1400,4097,65515] {
    let body = (0..<size).map { UInt8(truncatingIfNeeded: $0 * 73 + 11) }
    let padded: [UInt8] = [0,1,2] + body + [0]
    precondition(internetChecksum(padded[3..<(3+size)]) == reference(body))
    for v6 in [false, true] {
        let src = Array(UInt8(1)...UInt8(v6 ? 16 : 4))
        let dst = Array(src.reversed())
        let len = [UInt8(size >> 8), UInt8(size & 255)]
        for proto: UInt8 in (v6 ? [6,17,58] : [6,17]) {
            let trailer: [UInt8] = v6 ? [0,0] + len + [0,0,0,proto] : [0,proto] + len
            let expected = reference(src + dst + trailer + body)
            let checksum: ([UInt8], [UInt8], [UInt8]) -> UInt16
            switch proto {
            case 6: checksum = v6 ? tcpChecksum6 : tcpChecksum4
            case 17: checksum = v6 ? udpChecksum6 : udpChecksum4
            default: checksum = icmpv6Checksum6
            }
            precondition(checksum(src, dst, body) == (expected == 0 ? 65535 : expected))
            let zero = [UInt8](repeating: 0, count: src.count)
            precondition(checksum(zero, zero, [255, 253 - proto]) == 65535)
        }
    }
}
print("Passed checksum equivalence, odd offsets and zero substitution.")

for size in [8,16,36,43,44] {
    let engine = NatEngine(link: PongLink(extended: false))
    var b = [UInt8](repeating: 0, count: 44)
    put32(6, &b, 24)
    put32(2, &b, 36)
    put32(4, &b, 40)
    engine.receive(Frame(type: SpefiProto.pong, id: 0, payload: Array(b.prefix(size))))
    let fields = engine.takeTelemetryInterval().phoneFields
    precondition(fields?["udpDrop"] == (size >= 36 ? 6 : nil))
    precondition(fields?["udpRtDrop"] == (size >= 44 ? 2 : nil))
    precondition(fields?["udpTxDrop"] == (size >= 44 ? 4 : nil))
    precondition(engine.takeTelemetryInterval().phoneFields == nil)
}
final class UdpLink: RelayLink {
    var tcpOpens: [UInt32] = []
    var opens: [UInt32] = []
    func hello() throws {}
    func close() {}
    func waitReadable(ms: Int32) -> Bool { false }
    func recv() throws -> Frame { fatalError() }
    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        if type == SpefiProto.tcpOpen { tcpOpens.append(id) }
        if type == SpefiProto.udpOpen { opens.append(id) }
    }
}
for port: UInt16 in [53, 443] {
    let link = UdpLink()
    var clock = Date()
    let engine = NatEngine(link: link, udpClock: { clock })
    var packet = [UInt8](repeating: 0, count: 29)
    packet[0] = 0x45
    packet[9] = 17
    packet[16] = 1
    put16(29, &packet, 2)
    put16(8888, &packet, 20)
    put16(port, &packet, 22)
    put16(9, &packet, 24)
    engine.ingest(ip: packet)
    let delay: Double = port == 53 ? 9 : 60
    let limit: Double = port == 53 ? 10 : 120
    clock.addTimeInterval(delay)
    engine.ingest(ip: packet)
    clock.addTimeInterval(delay)
    var replies = 0
    engine.onOutgoingPacket = { _, _ in replies += 1 }
    engine.receive(Frame(type: SpefiProto.udpData, id: 1, payload: [42]))
    clock.addTimeInterval(limit - 0.1)
    engine.sweepFlows()
    precondition(replies == 1 && engine.flowCount == 1 && link.opens == [1])
    clock.addTimeInterval(0.2)
    engine.ingest(ip: packet)
    engine.receive(Frame(type: SpefiProto.udpClose, id: 1, payload: []))
    precondition(link.opens == [1,2] && engine.flowCount == 1)
    clock.addTimeInterval(limit)
    engine.sweepFlows()
    precondition(engine.flowCount == 0)
}
print("Passed legacy and split PONG, DNS retry, delayed replies, re-open and late close.")

var rolling = RollingRtt()
precondition(rolling.median(at: 0) == nil)
rolling.record(sent: 0, now: 1_110_000)
rolling.record(sent: 1_000_000, now: 3_200_000)
precondition(rolling.median(at: 3_200_000) == 1.7)
precondition(rolling.median(at: 5_001_110_000) == 2.2)
precondition(rolling.median(at: 5_003_200_000) == nil)

for v6 in [false, true] {
    for tcpFirst in [false, true] {
        let link = UdpLink()
        let engine = NatEngine(link: link)
        let h = v6 ? 40 : 20
        var syn = [UInt8](repeating: 0, count: h + 20)
        syn[0] = v6 ? 0x60 : 0x45
        syn[v6 ? 6 : 9] = 6
        syn[h-1] = 1
        put16(v6 ? 20 : 40, &syn, v6 ? 4 : 2)
        put16(8888, &syn, h)
        put16(443, &syn, h+2)
        syn[h+12] = 0x50
        syn[h+13] = 2
        var udp = syn
        udp[v6 ? 6 : 9] = 17
        put16(9, &udp, h+4)
        engine.ingest(ip: tcpFirst ? syn : udp)
        engine.ingest(ip: tcpFirst ? udp : syn)
        precondition(engine.flowCount == 2 && link.opens.count == 1 && link.tcpOpens.count == 1)
        let tid = link.tcpOpens[0], uid = link.opens[0]
        precondition(tid != uid)
        var replies: [UInt8] = []
        engine.onOutgoingPacket = { _, bytes in
            let proto = bytes[v6 ? 6 : 9]
            replies.append(proto)
            let addresses = Array(bytes[(v6 ? 8 : 12)..<h])
            let pseudo = addresses + [0, proto, 0, UInt8(bytes.count - h)]
            precondition(reference(pseudo + Array(bytes.dropFirst(h))) == 0)
            if !v6 { precondition(reference(Array(bytes.prefix(h))) == 0) }
        }
        engine.receive(Frame(type: SpefiProto.tcpOpenOk, id: tid, payload: []))
        engine.receive(Frame(type: SpefiProto.udpData, id: uid, payload: [1,2,3]))
        syn[h+13] = 4
        engine.ingest(ip: syn)
        engine.ingest(ip: udp)
        engine.receive(Frame(type: SpefiProto.udpData, id: uid, payload: [4]))
        precondition(engine.flowCount == 1 && link.opens == [uid] && replies == [6,17,17])
        engine.receive(Frame(type: SpefiProto.udpClose, id: uid, payload: []))
        precondition(engine.flowCount == 0)
        syn[h+13] = 2
        engine.ingest(ip: syn)
        engine.ingest(ip: udp)
        engine.pauseForRestart()
        let before = replies.count
        let (next, resets) = engine.drainFlows()
        precondition(engine.flowCount == 0 && next == 5 && replies.count == before)
        precondition(resets.count == 1 && resets[0].1[h+13] == 0x14)
        engine.onOutgoingPacket?(resets[0].0, resets[0].1)
        precondition(replies.last == 6)
        let fresh = NatEngine(link: link, initialFlowId: next)
        fresh.ingest(ip: udp)
        precondition(link.opens.last == next)
    }
}
print("Passed rolling RTT and dual-stack TCP/UDP tuple isolation.")

// A driver can ignore the DISCONNECT timeout even when writeLock was free.
// Let the mock return after observing the forced-exit decision, so no worker
// or fake device survives into the next test.
for mode in 0...2 {
    let link = try AoaLink.connect()
    stallDisconnect = true
    ignoreAbort = mode != 0
    abortResult = mode == 2 ? Int32(bitPattern: 0xe00002c0) : 0
    aborts = 0
    let restored = DispatchSemaphore(value: 0)
    let closed = DispatchSemaphore(value: 0)
    let start = ProcessInfo.processInfo.systemUptime
    let clean = HelperShutdown.finish(restore: {
        restored.signal()
    }, notify: {
        _ = try? link.writeFrame(type: SpefiProto.disconnect, id: 0, payload: [], timeoutMs: 250)
    }, close: {
        precondition(restored.wait(timeout: .now()) == .success)
        precondition(wedged.wait(timeout: .now()) == .success)
        link.close()
        closed.signal()
    })
    precondition(clean == (mode == 0))
    precondition(ProcessInfo.processInfo.systemUptime - start < 1.8)
    if !clean {
        precondition(closed.wait(timeout: .now()) == .timedOut)
        unblock.signal()
    }
    precondition(closed.wait(timeout: .now() + 1) == .success)
    precondition(mode == 1 ? (2...7).contains(aborts) : aborts == 1)
    stallDisconnect = false
}
let restoring = DispatchSemaphore(value: 0)
let restoredOnce = DispatchSemaphore(value: 0)
let slowRoutes = RouteLifetime<FakeRoutes> { _ in
    restoring.signal()
    Thread.sleep(forTimeInterval: 0.9)
    restoredOnce.signal()
}
_ = try slowRoutes.acquire(stopping: { false }, create: FakeRoutes.init)
slowRoutes.hold(until: .now())
precondition(restoring.wait(timeout: .now() + 1) == .success)
precondition(HelperShutdown.finish(restore: { slowRoutes.teardown() }, notify: {}, close: {}))
precondition(restoredOnce.wait(timeout: .now()) == .success)
precondition(restoredOnce.wait(timeout: .now()) == .timedOut)
print("Passed stalled DISCONNECT, ignored and terminal abort, and concurrent route restoration.")
