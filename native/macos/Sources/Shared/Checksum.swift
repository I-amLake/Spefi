import Foundation

func put16(_ value: UInt16, _ buf: inout [UInt8], _ offset: Int) {
    buf[offset] = UInt8(value >> 8)
    buf[offset + 1] = UInt8(value & 0xFF)
}

func put32(_ value: UInt32, _ buf: inout [UInt8], _ offset: Int) {
    buf[offset] = UInt8((value >> 24) & 0xFF)
    buf[offset + 1] = UInt8((value >> 16) & 0xFF)
    buf[offset + 2] = UInt8((value >> 8) & 0xFF)
    buf[offset + 3] = UInt8(value & 0xFF)
}

func read16(_ buf: [UInt8], _ offset: Int) -> UInt16 {
    (UInt16(buf[offset]) << 8) | UInt16(buf[offset + 1])
}

func read32(_ buf: [UInt8], _ offset: Int) -> UInt32 {
    (UInt32(buf[offset]) << 24) | (UInt32(buf[offset + 1]) << 16) |
        (UInt32(buf[offset + 2]) << 8) | UInt32(buf[offset + 3])
}

/// One's complement internet checksum. A result of 0 is valid; TCP/UDP callers
/// must substitute 0xFFFF when the computed checksum is 0.
func internetChecksum(_ data: [UInt8]) -> UInt16 {
    var sum: UInt32 = 0
    var i = 0
    while i + 1 < data.count {
        sum &+= (UInt32(data[i]) << 8) | UInt32(data[i + 1])
        i += 2
    }
    if i < data.count { sum &+= UInt32(data[i]) << 8 }
    while sum > 0xFFFF {
        sum = (sum & 0xFFFF) &+ (sum >> 16)
    }
    return ~UInt16(truncatingIfNeeded: sum)
}

func tcpChecksum4(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {
    transportChecksum4(src: src, dst: dst, segment: tcp, proto: 6)
}

func udpChecksum4(src: [UInt8], dst: [UInt8], udp: [UInt8]) -> UInt16 {
    transportChecksum4(src: src, dst: dst, segment: udp, proto: 17)
}

private func transportChecksum4(src: [UInt8], dst: [UInt8], segment: [UInt8], proto: UInt8) -> UInt16 {
    var buf = [UInt8]()
    buf.reserveCapacity(12 + segment.count)
    buf.append(contentsOf: src)
    buf.append(contentsOf: dst)
    buf.append(0)
    buf.append(proto)
    let len = UInt16(segment.count)
    buf.append(UInt8(len >> 8))
    buf.append(UInt8(len & 0xFF))
    buf.append(contentsOf: segment)
    let c = internetChecksum(buf)
    return c == 0 ? 0xFFFF : c
}

func udpChecksum6(src: [UInt8], dst: [UInt8], udp: [UInt8]) -> UInt16 {
    transportChecksum6(src: src, dst: dst, segment: udp, proto: 17)
}

func tcpChecksum6(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {
    transportChecksum6(src: src, dst: dst, segment: tcp, proto: 6)
}

func icmpv6Checksum6(src: [UInt8], dst: [UInt8], icmp: [UInt8]) -> UInt16 {
    transportChecksum6(src: src, dst: dst, segment: icmp, proto: 58)
}

private func transportChecksum6(src: [UInt8], dst: [UInt8], segment: [UInt8], proto: UInt8) -> UInt16 {
    var buf = [UInt8]()
    buf.reserveCapacity(40 + segment.count)
    buf.append(contentsOf: src)
    buf.append(contentsOf: dst)
    let len = UInt32(segment.count)
    buf.append(UInt8((len >> 24) & 0xFF))
    buf.append(UInt8((len >> 16) & 0xFF))
    buf.append(UInt8((len >> 8) & 0xFF))
    buf.append(UInt8(len & 0xFF))
    buf.append(0)
    buf.append(0)
    buf.append(0)
    buf.append(proto)
    buf.append(contentsOf: segment)
    let c = internetChecksum(buf)
    return c == 0 ? 0xFFFF : c
}
