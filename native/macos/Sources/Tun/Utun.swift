import Darwin
import Foundation

struct Utun {
    let fd: Int32
    let name: String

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
        var tv = timeval(tv_sec: 0, tv_usec: 400_000)
        setsockopt(fd, SOL_SOCKET, SO_RCVTIMEO, &tv, socklen_t(MemoryLayout<timeval>.size))
        return Utun(fd: fd, name: String(cString: ifname))
    }

    /// Darwin prefixes utun packets with a 4-byte address family in network order.
    func readPacket() -> (af: UInt8, ip: [UInt8])? {
        var buf = [UInt8](repeating: 0, count: 65536)
        let n = buf.withUnsafeMutableBytes { raw -> Int in
            guard let p = raw.baseAddress else { return -1 }
            return Darwin.read(fd, p, raw.count)
        }
        if n < 0 {
            if errno == EAGAIN || errno == EWOULDBLOCK || errno == EINTR { return nil }
            return nil
        }
        if n <= 4 { return nil }
        let ip = Array(buf[4..<n])
        let af: UInt8 = (ip[0] >> 4) == 6 ? 6 : 4
        return (af, ip)
    }

    func writePacket(ip: [UInt8]) throws {
        guard let first = ip.first else { return }
        var frame = [UInt8](repeating: 0, count: 4 + ip.count)
        frame[3] = (first >> 4) == 6 ? 30 : 2
        frame.replaceSubrange(4..<frame.count, with: ip)
        try frame.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return }
            var off = 0
            var retries = 0
            while off < raw.count {
                let n = Darwin.write(fd, base.advanced(by: off), raw.count - off)
                if n < 0 {
                    if errno == EINTR { continue }
                    if (errno == ENOBUFS || errno == EAGAIN || errno == EWOULDBLOCK) && retries < 25 {
                        retries += 1
                        usleep(1000)
                        continue
                    }
                    throw spefiErrno("utun write")
                }
                retries = 0
                off += n
            }
        }
    }

    func closeFd() { close(fd) }
}
