import Darwin
import Foundation

final class Utun {
    private var fd: Int32
    private let readLock = NSLock()
    private let writeLock = NSLock()
    // Reused scratch buffers eliminate 65 KB per-packet heap allocations on the hot path.
    private var readBuf = [UInt8](repeating: 0, count: 65536)
    private var writeBuf = [UInt8](repeating: 0, count: 65540)
    let name: String

    private init(fd: Int32, name: String) {
        self.fd = fd
        self.name = name
    }

    static func open() throws -> Utun {
        let fd = socket(PF_SYSTEM, SOCK_DGRAM, SYSPROTO_CONTROL)
        if fd < 0 { throw spefiErrno("socket") }

        // ctl_info is u32 id + 96-byte name. CTLIOCGINFO = _IOWR('N', 3, ctl_info).
        var info = [UInt8](repeating: 0, count: 100)
        let cName = Array("com.apple.net.utun_control".utf8)
        for (i, byte) in cName.enumerated() { info[4 + i] = byte }
        let ioctlRc = info.withUnsafeMutableBytes { raw -> Int32 in
            guard let p = raw.baseAddress else { return -1 }
            return ioctl(fd, CUnsignedLong(0xC0644E03), p)
        }
        if ioctlRc != 0 {
            close(fd)
            throw spefiErrno("CTLIOCGINFO")
        }
        let ctlId = info.withUnsafeBytes { $0.loadUnaligned(fromByteOffset: 0, as: UInt32.self) }

        var addr = sockaddr_ctl()
        addr.sc_len = UInt8(MemoryLayout<sockaddr_ctl>.size)
        addr.sc_family = UInt8(AF_SYSTEM)
        addr.ss_sysaddr = UInt16(AF_SYS_CONTROL)
        addr.sc_id = ctlId
        addr.sc_unit = 0
        let connectRc = withUnsafePointer(to: &addr) { ptr -> Int32 in
            ptr.withMemoryRebound(to: sockaddr.self, capacity: 1) { sap in
                connect(fd, sap, socklen_t(MemoryLayout<sockaddr_ctl>.size))
            }
        }
        if connectRc != 0 {
            let err = errno
            close(fd)
            errno = err
            throw spefiErrno("connect utun")
        }

        var ifname = [CChar](repeating: 0, count: Int(IFNAMSIZ))
        var iflen = socklen_t(ifname.count)
        if getsockopt(fd, SYSPROTO_CONTROL, 2, &ifname, &iflen) != 0 {
            close(fd)
            throw spefiErrno("UTUN_OPT_IFNAME")
        }
        var sockBuf: Int32 = 2 * 1024 * 1024
        if setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size)) != 0 {
            sockBuf = 512 * 1024
            setsockopt(fd, SOL_SOCKET, SO_SNDBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size))
        }
        sockBuf = 2 * 1024 * 1024
        if setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size)) != 0 {
            sockBuf = 512 * 1024
            setsockopt(fd, SOL_SOCKET, SO_RCVBUF, &sockBuf, socklen_t(MemoryLayout<Int32>.size))
        }
        var timeout = timeval(tv_sec: 0, tv_usec: 400_000)
        let timeoutSize = socklen_t(MemoryLayout<timeval>.size)
        guard setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &timeout, timeoutSize) == 0,
              setsockopt(fd, SOL_SOCKET, SO_SNDTIMEO, &timeout, timeoutSize) == 0 else {
            let error = spefiErrno("set utun timeout")
            close(fd)
            throw error
        }
        return Utun(fd: fd, name: String(cString: ifname))
    }

    /// Darwin prefixes utun packets with a 4-byte address family in network order.
    func readPacket() throws -> (af: UInt8, ip: [UInt8])? {
        readLock.lock()
        defer { readLock.unlock() }
        guard fd >= 0 else { throw LinkError.message("utun is closed") }
        let n = readBuf.withUnsafeMutableBytes { raw -> Int in
            guard let p = raw.baseAddress else { return -1 }
            return Darwin.read(fd, p, raw.count)
        }
        if n < 0 {
            if errno == EAGAIN || errno == EWOULDBLOCK || errno == EINTR { return nil }
            throw spefiErrno("utun read")
        }
        if n == 0 { throw LinkError.message("utun disconnected") }
        if n <= 4 { return nil }
        let ip = Array(readBuf[4..<n])
        let af: UInt8 = (ip[0] >> 4) == 6 ? 6 : 4
        return (af, ip)
    }

    func writePacket(ip: [UInt8]) throws {
        guard let first = ip.first, ip.count <= 65536 else { return }
        writeLock.lock()
        defer { writeLock.unlock() }
        guard fd >= 0 else { throw LinkError.message("utun is closed") }
        let total = 4 + ip.count
        writeBuf[0] = 0
        writeBuf[1] = 0
        writeBuf[2] = 0
        writeBuf[3] = (first >> 4) == 6 ? 30 : 2
        writeBuf.replaceSubrange(4..<total, with: ip)
        try writeBuf.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return }
            var off = 0
            let deadline = DispatchTime.now() + .milliseconds(25)
            while off < total {
                let n = Darwin.write(fd, base.advanced(by: off), total - off)
                if n < 0 {
                    if DispatchTime.now() < deadline {
                        if errno == EINTR { continue }
                        if errno == ENOBUFS || errno == EAGAIN || errno == EWOULDBLOCK {
                            usleep(1000)
                            continue
                        }
                    }
                    throw spefiErrno("utun write")
                }
                guard n > 0 else { throw LinkError.message("utun write made no progress") }
                off += n
            }
        }
    }

    func closeFd() {
        // Wait for both I/O paths before releasing the descriptor to the OS.
        readLock.lock()
        defer { readLock.unlock() }
        writeLock.lock()
        defer { writeLock.unlock() }
        guard fd >= 0 else { return }
        Darwin.close(fd)
        fd = -1
    }
}
