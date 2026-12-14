import Darwin
import Foundation

protocol RelayLink: AnyObject {
    func hello() throws
    func close()
    func waitReadable(ms: Int32) -> Bool
    func hasBufferedFrame() -> Bool
    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws
    func send(type: UInt8, id: UInt32, payload: [UInt8], priority: RelayPriority) throws
    func recv() throws -> Frame
    func takeWriteLatencyStats() -> (p95Ms: Double, maxMs: Double, udpDrops: UInt32)
}

extension RelayLink {
    func hasBufferedFrame() -> Bool { false }
    func send(type: UInt8, id: UInt32, payload: [UInt8], priority: RelayPriority) throws {
        try send(type: type, id: id, payload: payload)
    }
    func takeWriteLatencyStats() -> (p95Ms: Double, maxMs: Double, udpDrops: UInt32) {
        (0, 0, 0)
    }
}

/// TCP connection to 127.0.0.1. Only the `--adb` debug path uses this.
/// `adb forward` bridges it to the phone. Normal connects use AOA bulk pipes.
final class FrameLink: RelayLink {
    let fd: Int32
    private let writeLock = NSLock()
    private var dead = false

    private init(fd: Int32) { self.fd = fd }

    static func connect(port: UInt16) throws -> FrameLink {
        let fd = socket(AF_INET, SOCK_STREAM, 0)
        if fd < 0 { throw spefiErrno("socket") }
        var one: Int32 = 1
        setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, socklen_t(MemoryLayout<Int32>.size))
        setsockopt(fd, SOL_SOCKET, SO_NOSIGPIPE, &one, socklen_t(MemoryLayout<Int32>.size))
        var buf: Int32 = 512 * 1024
        setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &buf, socklen_t(MemoryLayout<Int32>.size))
        setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &buf, socklen_t(MemoryLayout<Int32>.size))

        var addr = sockaddr_in()
        addr.sin_len = UInt8(MemoryLayout<sockaddr_in>.size)
        addr.sin_family = sa_family_t(AF_INET)
        addr.sin_port = port.bigEndian
        addr.sin_addr.s_addr = inet_addr("127.0.0.1")
        let rc = withUnsafePointer(to: &addr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                Darwin.connect(fd, sap, socklen_t(MemoryLayout<sockaddr_in>.size))
            }
        }
        if rc != 0 {
            let err = errno
            Darwin.close(fd)
            errno = err
            throw spefiErrno("connect 127.0.0.1:\(port)")
        }
        return FrameLink(fd: fd)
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
        writeLock.lock()
        dead = true
        writeLock.unlock()
        Darwin.close(fd)
    }

    func waitReadable(ms: Int32) -> Bool {
        var p = pollfd(fd: fd, events: Int16(POLLIN), revents: 0)
        let rc = poll(&p, 1, ms)
        return rc > 0
    }

    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        var frame = [UInt8](repeating: 0, count: 9 + payload.count)
        put32(UInt32(1 + 4 + payload.count), &frame, 0)
        frame[4] = type
        put32(id, &frame, 5)
        if !payload.isEmpty {
            frame.replaceSubrange(9..<frame.count, with: payload)
        }
        try writeFully(frame)
    }

    func recv() throws -> Frame {
        let lenBuf = try readFully(4)
        let bodyLen = Int(read32(lenBuf, 0))
        if bodyLen < 5 || bodyLen > SpefiProto.maxBody {
            throw LinkError.message("bad frame length \(bodyLen)")
        }
        let body = try readFully(bodyLen)
        let type = body[0]
        let id = read32(body, 1)
        let payload = bodyLen == 5 ? [] : Array(body[5..<bodyLen])
        return Frame(type: type, id: id, payload: payload)
    }

    private func writeFully(_ bytes: [UInt8]) throws {
        writeLock.lock()
        defer { writeLock.unlock() }
        if dead { throw LinkError.message("link closed") }
        try bytes.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return }
            var off = 0
            while off < raw.count {
                let n = Darwin.write(fd, base.advanced(by: off), raw.count - off)
                if n < 0 {
                    if errno == EINTR { continue }
                    throw spefiErrno("write")
                }
                off += n
            }
        }
    }

    private func readFully(_ count: Int) throws -> [UInt8] {
        var buf = [UInt8](repeating: 0, count: count)
        var off = 0
        while off < count {
            let n = buf.withUnsafeMutableBytes { raw -> Int in
                guard let base = raw.baseAddress else { return -1 }
                return Darwin.read(fd, base.advanced(by: off), count - off)
            }
            if n == 0 { throw LinkError.message("phone closed the relay") }
            if n < 0 {
                if errno == EINTR { continue }
                throw spefiErrno("read")
            }
            off += n
        }
        return buf
    }
}

func endpointPayload(af: UInt8, addr: [UInt8], port: UInt16) -> [UInt8] {
    var payload = [UInt8](repeating: 0, count: 19)
    payload[0] = af
    for i in 0..<min(16, addr.count) { payload[1 + i] = addr[i] }
    put16(port, &payload, 17)
    return payload
}
