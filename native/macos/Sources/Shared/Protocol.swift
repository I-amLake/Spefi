func encodeFrame(type: UInt8, id: UInt32, payload: [UInt8]) -> [UInt8] {
    var frame = [UInt8](repeating: 0, count: 9 + payload.count)
    put32(UInt32(1 + 4 + payload.count), &frame, 0)
    frame[4] = type
    put32(id, &frame, 5)
    if !payload.isEmpty {
        frame.replaceSubrange(9..<frame.count, with: payload)
    }
    return frame
}

func takeFrame(from buffer: inout [UInt8]) throws -> Frame? {
    if buffer.count < 4 { return nil }
    let bodyLen = Int(read32(buffer, 0))
    if bodyLen < 5 || bodyLen > SpefiProto.maxBody {
        throw LinkError.message("bad frame length \(bodyLen)")
    }
    if buffer.count < 4 + bodyLen { return nil }
    let body = Array(buffer[4..<(4 + bodyLen)])
    buffer.removeFirst(4 + bodyLen)
    let payload = bodyLen == 5 ? [UInt8]() : Array(body[5..<bodyLen])
    return Frame(type: body[0], id: read32(body, 1), payload: payload)
}
