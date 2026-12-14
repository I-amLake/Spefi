import Darwin

enum SpefiProto {
    static let version: UInt16 = 1
    static let port: UInt16 = 8400
    static let maxBody = 256 * 1024

    static let hello: UInt8 = 1
    static let helloAck: UInt8 = 2
    static let tcpOpen: UInt8 = 3
    static let tcpOpenOk: UInt8 = 4
    static let tcpOpenFail: UInt8 = 5
    static let tcpData: UInt8 = 6
    static let tcpClose: UInt8 = 7
    static let udpOpen: UInt8 = 8
    static let udpData: UInt8 = 9
    static let udpClose: UInt8 = 10
    static let ping: UInt8 = 11
    static let pong: UInt8 = 12
    static let disconnect: UInt8 = 13
    static let disconnectAck: UInt8 = 14
    static let tcpUploadCredit: UInt8 = 15
    static let dnsConfig: UInt8 = 16
    static let uploadCreditCapability: UInt8 = 1
}

enum RelayPriority {
    case control
    case realtimeUdp
    case bulk
}

struct Frame {
    var type: UInt8
    var id: UInt32
    var payload: [UInt8]
}

enum LinkError: Error, CustomStringConvertible {
    case message(String)
    var description: String {
        switch self {
        case .message(let text): return text
        }
    }
}

func spefiErrno(_ what: String) -> LinkError {
    LinkError.message("\(what): \(String(cString: strerror(errno)))")
}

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

/// Cursor-based O(1) frame extractor for streaming USB reads. Avoids O(N)
/// `removeFirst` memmoves when a single 32 KB bulk read carries many frames.
struct FrameBuffer {
    private var storage = [UInt8]()
    private var offset = 0

    var availableBytes: Int { storage.count - offset }

    mutating func append(_ bytes: UnsafeBufferPointer<UInt8>, count: Int) {
        guard count > 0, let base = bytes.baseAddress else { return }
        if offset == storage.count {
            storage.removeAll(keepingCapacity: true)
            offset = 0
        }
        storage.append(contentsOf: UnsafeBufferPointer(start: base, count: count))
    }

    mutating func append(_ slice: ArraySlice<UInt8>) {
        guard !slice.isEmpty else { return }
        if offset == storage.count {
            storage.removeAll(keepingCapacity: true)
            offset = 0
        }
        storage.append(contentsOf: slice)
    }

    mutating func clear() {
        storage.removeAll(keepingCapacity: true)
        offset = 0
    }

    func hasCompleteFrame() -> Bool {
        let avail = availableBytes
        if avail < 4 { return false }
        let bodyLen = Int(read32(storage, offset))
        if bodyLen < 5 || bodyLen > SpefiProto.maxBody { return true }
        return avail >= 4 + bodyLen
    }

    mutating func takeFrame() throws -> Frame? {
        let avail = availableBytes
        if avail < 4 { return nil }
        let bodyLen = Int(read32(storage, offset))
        if bodyLen < 5 || bodyLen > SpefiProto.maxBody {
            throw LinkError.message("bad frame length \(bodyLen)")
        }
        let total = 4 + bodyLen
        if avail < total { return nil }
        let type = storage[offset + 4]
        let id = read32(storage, offset + 5)
        let payload: [UInt8]
        if bodyLen == 5 {
            payload = []
        } else {
            payload = Array(storage[(offset + 9)..<(offset + total)])
        }
        offset += total
        if offset == storage.count {
            storage.removeAll(keepingCapacity: true)
            offset = 0
        } else if offset >= 32 * 1024 {
            storage.removeSubrange(0..<offset)
            offset = 0
        }
        return Frame(type: type, id: id, payload: payload)
    }
}

/// Pulls one frame out of an in-memory buffer. Returns nil when the buffer
/// does not yet hold a whole frame and does not consume bytes in that case.
/// USB accessory streams must use this. A 4-byte read on that stream drops
/// the rest of the USB packet.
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
