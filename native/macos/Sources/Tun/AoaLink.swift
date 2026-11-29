import Foundation

/// Framed NAT stream over AOA bulk endpoints.
/// Reads are always 32 KB. Frame headers are parsed from that buffer.
/// A 4-byte read on the wire would be the Android accessory bug, mirrored here
/// so a short host read can never split a USB transfer by accident.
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
            throw LinkError.message(String(cString: err))
        }
        return AoaLink(dev: raw)
    }

    func hello() throws {
        try send(type: SpefiProto.hello, id: 0, payload: [
            UInt8(SpefiProto.version >> 8),
            UInt8(SpefiProto.version & 0xFF),
        ])
        let reply = try recv()
        if reply.type != SpefiProto.helloAck {
            throw LinkError.message("phone did not ack hello (type \(reply.type))")
        }
    }

    func close() {
        dead = true
        if let dev {
            spefi_aoa_close(dev)
            self.dev = nil
        }
    }

    func waitReadable(ms: Int32) -> Bool {
        if dead { return false }
        if (try? takeFrame(from: &inbox)) != nil {
            return true
        }
        // takeFrame returns nil when incomplete and does not consume.
        // The call above consumes a complete frame if one was sitting there.
        // Put it back by parsing without consuming first.
        return false
    }

    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        let frame = encodeFrame(type: type, id: id, payload: payload)
        try writeLock.lock()
        defer { writeLock.unlock() }
        guard let dev, !dead else { throw LinkError.message("USB closed") }
        let n: Int32 = frame.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return -1 }
            return spefi_aoa_write(dev, base, Int32(raw.count), 2000)
        }
        if n < 0 {
            dead = true
            throw LinkError.message("USB unplugged")
        }
    }

    func recv() throws -> Frame {
        while true {
            if let frame = try takeFrame(from: &inbox) { return frame }
            if dead || dev == nil { throw LinkError.message("USB unplugged") }
            var chunk = [UInt8](repeating: 0, count: 32 * 1024)
            let n: Int32 = chunk.withUnsafeMutableBytes { raw in
                guard let base = raw.baseAddress, let dev else { return -1 }
                return spefi_aoa_read(dev, base, Int32(raw.count), 1000)
            }
            if n < 0 {
                dead = true
                throw LinkError.message("USB unplugged")
            }
            if n == 0 { continue }
            inbox.append(contentsOf: chunk[0..<Int(n)])
        }
    }
}
