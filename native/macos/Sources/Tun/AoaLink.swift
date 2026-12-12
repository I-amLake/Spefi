import Foundation

/// Framed NAT stream over AOA bulk endpoints.
/// Every USB read is 32 KB. Frame headers are parsed from `inbox`.
/// A short read is the Android accessory bug: the rest of that USB packet is dropped.
final class AoaLink: RelayLink {
    private var dev: OpaquePointer?
    private var inbox = [UInt8]()
    private var dead = false
    private let writeLock = NSLock()

    private init(dev: OpaquePointer) { self.dev = dev }

    static func connect() throws -> AoaLink {
        var raw: OpaquePointer?
        var err = [CChar](repeating: 0, count: 512)
        let rc: Int32 = err.withUnsafeMutableBufferPointer { buf in
            spefi_aoa_connect(&raw, buf.baseAddress, Int32(buf.count))
        }
        guard rc == 0, let raw else {
            let text = String(cString: err)
            throw LinkError.message(text.isEmpty ? "AOA connect failed" : text)
        }
        return AoaLink(dev: raw)
    }

    func hello() throws {
        try hello(ackTimeout: 12)
    }

    func hello(ackTimeout: TimeInterval) throws {
        let payload: [UInt8] = [
            UInt8(SpefiProto.version >> 8),
            UInt8(SpefiProto.version & 0xFF),
        ]
        let clock = ProcessInfo.processInfo
        let deadline = clock.systemUptime + ackTimeout
        let resendEvery = min(2.0, ackTimeout)
        var nextHello = clock.systemUptime
        while clock.systemUptime < deadline {
            let now = clock.systemUptime
            if now >= nextHello {
                let remaining = (deadline - now) * 1000
                if remaining < 1 { break }
                // A HELLO on a stale accessory pipe must not wait for the data-write timeout.
                try writeFrame(type: SpefiProto.hello, id: 0, payload: payload,
                               timeoutMs: Int32(min(1000, remaining)))
                nextHello = now + resendEvery
            }
            let remainMs = (min(deadline, nextHello) - clock.systemUptime) * 1000
            if remainMs < 1 { continue }
            let slice = Int32(min(400, remainMs))
            do {
                if let reply = try pull(timeoutMs: slice) {
                    if reply.type == SpefiProto.helloAck {
                        return
                    }
                    continue
                }
            } catch {
                if dead { throw error }
                inbox.removeAll(keepingCapacity: true)
                nextHello = clock.systemUptime
            }
        }
        throw LinkError.message("phone did not ack hello")
    }

    func close() {
        writeLock.lock()
        dead = true
        let current = dev
        dev = nil
        writeLock.unlock()
        if let current {
            spefi_aoa_close(current)
        }
    }

    /// True when `recv()` can return without another USB read, or when the
    /// cable is already dead so `recv()` can throw. Does not consume a frame.
    func waitReadable(ms: Int32) -> Bool {
        if dead || frameReady() { return true }
        if !readChunk(timeoutMs: ms) { return false }
        return dead || frameReady()
    }

    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        try writeFrame(type: type, id: id, payload: payload, timeoutMs: 10000)
    }

    @discardableResult
    func writeFrame(type: UInt8, id: UInt32, payload: [UInt8], timeoutMs: Int32) throws -> (bytes: Int32, kr: Int32) {
        let frame = encodeFrame(type: type, id: id, payload: payload)
        writeLock.lock()
        defer { writeLock.unlock() }
        guard let dev, !dead else { throw LinkError.message("USB closed") }
        let n: Int32 = frame.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return -1 }
            return spefi_aoa_write(dev, base, Int32(raw.count), timeoutMs)
        }
        let kr = spefi_aoa_last_kr(dev)
        if n != Int32(frame.count) {
            dead = true
            throw LinkError.message("USB write failed bytes=\(n) kr=0x\(String(UInt32(bitPattern: kr), radix: 16))")
        }
        return (bytes: n, kr: kr)
    }

    func recv() throws -> Frame {
        if dead { throw LinkError.message("USB unplugged") }
        if let frame = try takeFrame(from: &inbox) { return frame }
        throw LinkError.message("USB unplugged")
    }

    private func pull(timeoutMs: Int32) throws -> Frame? {
        if let frame = try takeFrame(from: &inbox) { return frame }
        if !readChunk(timeoutMs: timeoutMs) { return nil }
        if dead { throw LinkError.message("USB unplugged") }
        return try takeFrame(from: &inbox)
    }

    /// Appends one USB transfer. Returns false only on a timeout with no new bytes.
    private func readChunk(timeoutMs: Int32) -> Bool {
        if dead || dev == nil {
            dead = true
            return true
        }
        var chunk = [UInt8](repeating: 0, count: 32 * 1024)
        let n: Int32 = chunk.withUnsafeMutableBytes { raw in
            guard let base = raw.baseAddress, let dev else { return -1 }
            return spefi_aoa_read(dev, base, Int32(raw.count), timeoutMs)
        }
        if n < 0 {
            dead = true
            return true
        }
        if n == 0 { return false }
        inbox.append(contentsOf: chunk[0..<Int(n)])
        return true
    }

    private func frameReady() -> Bool {
        if inbox.count < 4 { return false }
        let bodyLen = Int(read32(inbox, 0))
        if bodyLen < 5 || bodyLen > SpefiProto.maxBody { return true }
        return inbox.count >= 4 + bodyLen
    }
}
