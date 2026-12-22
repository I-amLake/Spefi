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

func read16<C: RandomAccessCollection>(_ buf: C, _ relative: Int) -> UInt16
where C.Element == UInt8, C.Index == Int {
    let offset = buf.startIndex + relative
    return (UInt16(buf[offset]) << 8) | UInt16(buf[offset + 1])
}

func read32<C: RandomAccessCollection>(_ buf: C, _ relative: Int) -> UInt32
where C.Element == UInt8, C.Index == Int {
    let offset = buf.startIndex + relative
    return (UInt32(buf[offset]) << 24) | (UInt32(buf[offset + 1]) << 16) |
        (UInt32(buf[offset + 2]) << 8) | UInt32(buf[offset + 3])
}

// All pseudo-header components preceding the segment have even lengths.
@inline(__always)
private func addWords<C: RandomAccessCollection>(_ bytes: C, to sum: inout UInt32)
where C.Element == UInt8, C.Index == Int {
    var i = bytes.startIndex
    while i + 1 < bytes.endIndex {
        sum &+= (UInt32(bytes[i]) << 8) | UInt32(bytes[i + 1])
        i += 2
    }
    if i < bytes.endIndex { sum &+= UInt32(bytes[i]) << 8 }
}

private func finish(_ sum: UInt32) -> UInt16 {
    var value = sum
    while value > 0xffff { value = (value & 0xffff) + (value >> 16) }
    return ~UInt16(value)
}

func internetChecksum<C: RandomAccessCollection>(_ data: C) -> UInt16
where C.Element == UInt8, C.Index == Int {
    var sum: UInt32 = 0
    addWords(data, to: &sum)
    return finish(sum)
}

// Both address families sum the same fields. Zero padding adds nothing.
private func transportChecksum(src: [UInt8], dst: [UInt8], segment: [UInt8], proto: UInt8) -> UInt16 {
    let length = UInt32(segment.count)
    var sum = UInt32(proto) + (length >> 16) + (length & 0xffff)
    addWords(src, to: &sum)
    addWords(dst, to: &sum)
    addWords(segment, to: &sum)
    let result = finish(sum)
    return result == 0 ? 0xffff : result
}

func tcpChecksum4(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {
    transportChecksum(src: src, dst: dst, segment: tcp, proto: 6)
}

func udpChecksum4(src: [UInt8], dst: [UInt8], udp: [UInt8]) -> UInt16 {
    transportChecksum(src: src, dst: dst, segment: udp, proto: 17)
}

func udpChecksum6(src: [UInt8], dst: [UInt8], udp: [UInt8]) -> UInt16 {
    transportChecksum(src: src, dst: dst, segment: udp, proto: 17)
}

func tcpChecksum6(src: [UInt8], dst: [UInt8], tcp: [UInt8]) -> UInt16 {
    transportChecksum(src: src, dst: dst, segment: tcp, proto: 6)
}

func icmpv6Checksum6(src: [UInt8], dst: [UInt8], icmp: [UInt8]) -> UInt16 {
    transportChecksum(src: src, dst: dst, segment: icmp, proto: 58)
}

// Both addresses immediately precede the transport header in generated replies.
// Sum the full contiguous range in one pass, including an odd trailing byte.
func replyChecksum(_ ip: [UInt8], header: Int, proto: UInt8) -> UInt16 {
    var sum = UInt32(proto) + UInt32(ip.count - header)
    ip.withUnsafeBytes { bytes in
        var i = header == 40 ? 8 : 12
        while i + 1 < bytes.count {
            sum &+= UInt32(UInt16(bigEndian: bytes.loadUnaligned(fromByteOffset: i, as: UInt16.self)))
            i += 2
        }
        if i < bytes.count { sum &+= UInt32(bytes[i]) << 8 }
    }
    let result = finish(sum)
    return result == 0 ? 0xffff : result
}
