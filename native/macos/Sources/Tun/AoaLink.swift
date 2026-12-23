import Foundation

private struct USBWriteError: Error, CustomStringConvertible {
    let bytes: Int32
    let kr: UInt32
    var description: String { "USB write failed bytes=\(bytes) kr=0x\(String(kr, radix: 16))" }
}

enum AoaConnectCategory {
    case absent
    case switchFailed
    case accessoryUnavailable
}

struct AoaConnectError: Error, CustomStringConvertible {
    let description: String
    let category: AoaConnectCategory
}

enum AoaHelloError: Error, CustomStringConvertible {
    case writeTimeout(kr: UInt32)
    case writeFailed(String)
    case noAck

    var description: String {
        switch self {
        case .writeTimeout(let kr):
            return "HELLO write timed out (kr=0x\(String(kr, radix: 16)))"
        case .writeFailed(let detail):
            return "HELLO write failed: \(detail)"
        case .noAck:
            return "HELLO sent, phone did not reply with ACK"
        }
    }

    var userDetail: String {
        switch self {
        case .writeTimeout:
            return "USB handshake write timed out. Retrying…"
        case .writeFailed:
            return "USB accessory write failed during handshake. Retrying…"
        case .noAck:
            return "No reply to the USB handshake. Retrying…"
        }
    }
}

/// Framed NAT stream over AOA bulk endpoints.
/// Every USB read is 32 KB. Frame headers are parsed from `inbox` with an O(1) cursor.
/// Outbound traffic uses a dedicated priority writer thread with zero-delay 16 KB
/// coalescing so `utun.readPacket()` never stalls on USB bulk writes.
final class AoaLink: RelayLink {
    private static let maxBatchBytes = 16_384
    private static let maxRealtimeUdpFrames = 64
    private static let maxBulkQueueBytes = 2 * 1024 * 1024

    private var dev: OpaquePointer?
    private var inbox = FrameBuffer()
    private var readScratch = [UInt8](repeating: 0, count: 32 * 1024)
    private var dead = false // Protected by queueCond.
    private let readLock = NSLock()
    private let writeLock = NSLock()

    // Async Mac -> Phone priority writer state (protected by queueCond).
    private let queueCond = NSCondition()
    private var controlQueue = [[UInt8]]()
    private var controlHead = 0
    private var realtimeQueue = [[UInt8]]()
    private var realtimeHead = 0
    private var bulkQueue = [[UInt8]]()
    private var bulkHead = 0
    private var bulkBytes = 0
    private var batchInFlight = false
    private(set) var supportsRestart = false
    private var nonce = UInt32.random(in: 1...UInt32.max)
    private var writerStarted = false
    private var writerStopped = false
    private var disconnecting = false
    private var terminalError: String?
    private var writeLatenciesMs = [Double]()
    private var udpDropCount: UInt32 = 0

    private let writeBudgetMs: Int32

    private init(dev: OpaquePointer, writeBudgetMs: Int32) {
        self.dev = dev
        self.writeBudgetMs = writeBudgetMs
    }

    static func connect(dataWriteTimeoutMs: Int32 = AoaLink.dataWriteTimeoutMs) throws -> AoaLink {
        var raw: OpaquePointer?
        var err = [CChar](repeating: 0, count: 512)
        let rc: Int32 = err.withUnsafeMutableBufferPointer { buf in
            spefi_aoa_connect(&raw, buf.baseAddress, Int32(buf.count))
        }
        guard rc == 0, let raw else {
            let text = String(cString: err)
            let category: AoaConnectCategory
            switch rc {
            case 2: category = .switchFailed
            case 3: category = .accessoryUnavailable
            default: category = .absent
            }
            throw AoaConnectError(description: text.isEmpty ? "AOA connect failed" : text, category: category)
        }
        return AoaLink(dev: raw, writeBudgetMs: dataWriteTimeoutMs)
    }

    // Allow a brief power negotiation to finish without replaying a partial write.
    static let dataWriteTimeoutMs: Int32 = 5000
    static let helloWriteTimeoutMs: Int32 = 450

    func hello() throws {
        try hello(ackTimeout: AoaRecovery.helloAckWindow)
    }

    // Called only after the old reader has exited and packet ingestion has stopped.
    func restartSession() throws {
        guard supportsRestart else { throw LinkError.message("Legacy relay") }
        queueCond.lock()
        clearPendingLocked()
        queueCond.broadcast()
        let deadline = Date().addingTimeInterval(0.5)
        while batchInFlight && !writerStopped && !dead {
            if !queueCond.wait(until: deadline) { break }
        }
        let ready = !batchInFlight && !writerStopped && !dead
        queueCond.unlock()
        guard ready else { throw LinkError.message("USB writer did not drain") }
        nonce = nonce == .max ? 1 : nonce + 1
        try hello(ackTimeout: 1, restarting: true)
    }

    func hello(ackTimeout: TimeInterval, restarting: Bool = false) throws {
        let payload: [UInt8] = [
            UInt8(SpefiProto.version >> 8),
            UInt8(SpefiProto.version & 0xFF),
        ]
        let clock = ProcessInfo.processInfo
        let deadline = clock.systemUptime + ackTimeout
        let resendEvery = min(0.35, ackTimeout)
        var nextHello = clock.systemUptime
        while clock.systemUptime < deadline {
            let now = clock.systemUptime
            if now >= nextHello {
                let remaining = (deadline - now) * 1000
                if remaining < 1 { break }
                // A HELLO on a stale accessory pipe must fail fast instead of
                // blocking for a full data-write timeout.
                do {
                    try writeFrame(type: SpefiProto.hello, id: nonce, payload: payload,
                                   timeoutMs: Int32(min(Double(Self.helloWriteTimeoutMs), remaining)))
                } catch {
                    let kr = (error as? USBWriteError)?.kr ?? 0
                    if kr == 0xe0004051 || kr == 0xe00002d6 {
                        throw AoaHelloError.writeTimeout(kr: kr)
                    }
                    throw AoaHelloError.writeFailed("\(error)")
                }
                nextHello = restarting ? deadline : now + resendEvery
            }
            let remainMs = (min(deadline, nextHello) - clock.systemUptime) * 1000
            if remainMs < 1 { continue }
            let slice = Int32(min(400, ceil(remainMs)))
            do {
                if let reply = try pull(timeoutMs: slice) {
                    if reply.type == SpefiProto.helloAck &&
                        (reply.id == nonce || (!restarting && reply.id == 0)) {
                        supportsRestart = reply.id == nonce
                        return
                    }
                    continue
                }
            } catch {
                if restarting || isDead { throw error }
                readLock.lock()
                inbox.clear()
                readLock.unlock()
                nextHello = clock.systemUptime
            }
        }
        throw AoaHelloError.noAck
    }

    private var isDead: Bool {
        queueCond.lock()
        defer { queueCond.unlock() }
        return dead
    }

    private var failure: String {
        queueCond.lock()
        defer { queueCond.unlock() }
        return terminalError ?? "USB closed"
    }

    private func markDead(_ reason: String? = nil) {
        queueCond.lock()
        if !dead { terminalError = reason }
        dead = true
        queueCond.broadcast()
        queueCond.unlock()
    }

    private func stopAsyncWriter(disconnect: Bool = false) {
        queueCond.lock()
        disconnecting = disconnecting || disconnect
        writerStopped = true
        clearPendingLocked()
        queueCond.broadcast()
        queueCond.unlock()
    }

    private func clearPendingLocked() {
        controlQueue.removeAll(keepingCapacity: false)
        controlHead = 0
        realtimeQueue.removeAll(keepingCapacity: false)
        realtimeHead = 0
        bulkQueue.removeAll(keepingCapacity: false)
        bulkHead = 0
        bulkBytes = 0
    }

    func close() {
        stopAsyncWriter()
        markDead()
        readLock.lock()
        // DISCONNECT gets its normal write/ACK budget before close. readLock
        // pins dev across cancellation and serializes concurrent close calls.
        // Retry if cancellation raced submission or a pipe-stall retry.
        // Stop issuing aborts after 500 ms. Recovery must still wait for
        // ownership before releasing the handle. Explicit STOP has a separate
        // process deadline after network cleanup.
        let abortDeadline = ProcessInfo.processInfo.systemUptime + 0.5
        var waitSec = 0.025
        var lastAbortKr: Int32?
        var abortAttempts = 0
        while !writeLock.lock(before: Date().addingTimeInterval(waitSec)) {
            guard let dev, ProcessInfo.processInfo.systemUptime < abortDeadline else {
                writeLock.lock()
                break
            }
            let kr = spefi_aoa_abort_write(dev)
            abortAttempts += 1
            if lastAbortKr != kr {
                lastAbortKr = kr
                logTun("USB closing: abort OUT kr=0x\(String(UInt32(bitPattern: kr), radix: 16)) attempt=\(abortAttempts)")
            }
            let u = UInt32(bitPattern: kr)
            if u == 0xe00002c0 || u == 0xe00002cd {
                writeLock.lock()
                break
            }
            waitSec = min(0.100, waitSec * 2)
        }
        let current = dev
        dev = nil
        writeLock.unlock()
        readLock.unlock()
        if let current {
            spefi_aoa_close(current)
        }
    }

    /// True when `recv()` can return without another USB read, or when the
    /// cable is already dead so `recv()` can throw. Does not consume a frame.
    func waitReadable(ms: Int32) -> Bool {
        readLock.lock()
        defer { readLock.unlock() }
        if isDead || inbox.hasCompleteFrame() { return true }
        if !readChunk(timeoutMs: ms) { return false }
        return isDead || inbox.hasCompleteFrame()
    }

    func hasBufferedFrame() -> Bool {
        readLock.lock()
        defer { readLock.unlock() }
        return !isDead && inbox.hasCompleteFrame()
    }

    func send(type: UInt8, id: UInt32, payload: [UInt8]) throws {
        let priority: RelayPriority
        switch type {
        case SpefiProto.tcpData: priority = .bulk
        case SpefiProto.udpData: priority = payload.count <= 1400 ? .realtimeUdp : .bulk
        default: priority = .control
        }
        try send(type: type, id: id, payload: payload, priority: priority)
    }

    func send(type: UInt8, id: UInt32, payload: [UInt8], priority: RelayPriority) throws {
        let frame = encodeFrame(type: type, id: id, payload: payload)
        queueCond.lock()
        defer { queueCond.unlock() }
        if let err = terminalError {
            throw LinkError.message(err)
        }
        if disconnecting && !dead && type == SpefiProto.ping { return }
        if writerStopped || dead {
            throw LinkError.message("USB closed")
        }
        if !writerStarted {
            writerStarted = true
            let thread = Thread { [weak self] in self?.writerLoop() }
            thread.name = "spefi-aoa-tx"
            thread.qualityOfService = .userInteractive
            thread.start()
        }
        // A graceful TCP half-close belongs behind DATA in the same FIFO.
        let lane: RelayPriority = type == SpefiProto.tcpClose && payload.first != 1 ? .bulk : priority
        switch lane {
        case .control:
            controlQueue.append(frame)
        case .realtimeUdp:
            let queued = realtimeQueue.count - realtimeHead
            if queued >= Self.maxRealtimeUdpFrames {
                realtimeHead += 1
                udpDropCount &+= 1
                if realtimeHead >= 32 {
                    realtimeQueue.removeFirst(realtimeHead)
                    realtimeHead = 0
                }
            }
            realtimeQueue.append(frame)
        case .bulk:
            while bulkBytes + frame.count > Self.maxBulkQueueBytes && !writerStopped && !dead && terminalError == nil {
                queueCond.wait()
            }
            if let err = terminalError { throw LinkError.message(err) }
            if writerStopped || dead { throw LinkError.message("USB closed") }
            bulkQueue.append(frame)
            bulkBytes += frame.count
        }
        queueCond.signal()
    }

    func takeWriteLatencyStats() -> (p95Ms: Double, maxMs: Double, udpDrops: UInt32) {
        queueCond.lock()
        let samples = writeLatenciesMs
        writeLatenciesMs.removeAll(keepingCapacity: true)
        let drops = udpDropCount
        udpDropCount = 0
        queueCond.unlock()
        guard !samples.isEmpty else { return (0, 0, drops) }
        let sorted = samples.sorted()
        let p95Idx = min(sorted.count - 1, Int(ceil(Double(sorted.count) * 0.95)) - 1)
        return (sorted[p95Idx], sorted.last ?? 0, drops)
    }

    private func writerLoop() {
        var batch = [UInt8](repeating: 0, count: Self.maxBatchBytes)
        while true {
            var directFrame: [UInt8]? = nil
            var batchLen = 0

            queueCond.lock()
            while !writerStopped && !dead && !hasQueuedLocked() {
                queueCond.wait()
            }
            if writerStopped || dead {
                queueCond.unlock()
                return
            }
            // Mark ownership before releasing the queue lock, even before taking writeLock.
            batchInFlight = true
            if let first = popNextLocked() {
                if first.count > Self.maxBatchBytes {
                    directFrame = first
                } else {
                    batch.replaceSubrange(0..<first.count, with: first)
                    batchLen = first.count
                    while let nextSize = peekNextSizeLocked(), batchLen + nextSize <= Self.maxBatchBytes {
                        guard let next = popNextLocked() else { break }
                        batch.replaceSubrange(batchLen..<(batchLen + next.count), with: next)
                        batchLen += next.count
                    }
                }
            }
            queueCond.broadcast()
            queueCond.unlock()

            let t0 = DispatchTime.now().uptimeNanoseconds
            do {
                if let single = directFrame {
                    try writeRaw(single, count: single.count, timeoutMs: writeBudgetMs, queued: true)
                } else if batchLen > 0 {
                    try writeRaw(batch, count: batchLen, timeoutMs: writeBudgetMs, queued: true)
                }
                let elapsedMs = Double(DispatchTime.now().uptimeNanoseconds - t0) / 1_000_000.0
                queueCond.lock()
                batchInFlight = false
                queueCond.broadcast()
                if writeLatenciesMs.count < 2048 {
                    writeLatenciesMs.append(elapsedMs)
                }
                queueCond.unlock()
            } catch {
                queueCond.lock()
                batchInFlight = false
                if !dead { terminalError = "\(error)" }
                writerStopped = true
                queueCond.broadcast()
                queueCond.unlock()
                return
            }
        }
    }

    private func hasQueuedLocked() -> Bool {
        controlHead < controlQueue.count || realtimeHead < realtimeQueue.count || bulkHead < bulkQueue.count
    }

    private func peekNextSizeLocked() -> Int? {
        if controlHead < controlQueue.count { return controlQueue[controlHead].count }
        if realtimeHead < realtimeQueue.count { return realtimeQueue[realtimeHead].count }
        if bulkHead < bulkQueue.count { return bulkQueue[bulkHead].count }
        return nil
    }

    private func popNextLocked() -> [UInt8]? {
        if controlHead < controlQueue.count {
            let item = controlQueue[controlHead]
            controlHead += 1
            if controlHead == controlQueue.count {
                controlQueue.removeAll(keepingCapacity: true)
                controlHead = 0
            } else if controlHead >= 64 {
                controlQueue.removeFirst(controlHead)
                controlHead = 0
            }
            return item
        }
        if realtimeHead < realtimeQueue.count {
            let item = realtimeQueue[realtimeHead]
            realtimeHead += 1
            if realtimeHead == realtimeQueue.count {
                realtimeQueue.removeAll(keepingCapacity: true)
                realtimeHead = 0
            } else if realtimeHead >= 32 {
                realtimeQueue.removeFirst(realtimeHead)
                realtimeHead = 0
            }
            return item
        }
        if bulkHead < bulkQueue.count {
            let item = bulkQueue[bulkHead]
            bulkHead += 1
            bulkBytes -= item.count
            if bulkHead == bulkQueue.count {
                bulkQueue.removeAll(keepingCapacity: true)
                bulkHead = 0
                bulkBytes = 0
            } else if bulkHead >= 64 {
                bulkQueue.removeFirst(bulkHead)
                bulkHead = 0
            }
            return item
        }
        return nil
    }

    @discardableResult
    func writeFrame(type: UInt8, id: UInt32, payload: [UInt8], timeoutMs: Int32) throws -> (bytes: Int32, kr: Int32) {
        if type == SpefiProto.disconnect {
            stopAsyncWriter(disconnect: true)
        }
        let frame = encodeFrame(type: type, id: id, payload: payload)
        return try writeRaw(frame, count: frame.count, timeoutMs: timeoutMs)
    }

    @discardableResult
    private func writeRaw(_ bytes: [UInt8], count: Int, timeoutMs: Int32, queued: Bool = false) throws -> (bytes: Int32, kr: Int32) {
        let monoDeadline = ProcessInfo.processInfo.systemUptime + Double(timeoutMs) / 1000.0
        let deadline = Date().addingTimeInterval(Double(timeoutMs) / 1000.0)
        guard writeLock.lock(before: deadline) else { throw LinkError.message("USB writer busy") }
        defer { writeLock.unlock() }
        queueCond.lock()
        let discard = queued && writerStopped
        let closed = dead || (disconnecting && bytes.count > 4 && bytes[4] == SpefiProto.hello)
        queueCond.unlock()
        if discard { return (0, 0) }
        guard let dev, !closed else { throw LinkError.message("USB closed") }
        let remaining = (monoDeadline - ProcessInfo.processInfo.systemUptime) * 1000.0
        guard remaining > 0 else { throw LinkError.message("USB write timed out waiting for pipe") }
        var kr: Int32 = 0
        let start = DispatchTime.now().uptimeNanoseconds
        let n: Int32 = bytes.withUnsafeBytes { raw in
            guard let base = raw.baseAddress else { return -1 }
            return spefi_aoa_write(dev, base, Int32(count), min(timeoutMs, Int32(ceil(remaining))), &kr)
        }
        let ms = (DispatchTime.now().uptimeNanoseconds - start) / 1_000_000
        if n != Int32(count) {
            let error = USBWriteError(bytes: n, kr: UInt32(bitPattern: kr))
            markDead(error.description)
            logTun("\(error) elapsedMs=\(ms) requested=\(count) queued=\(queued)")
            throw error
        }
        if ms >= 250 {
            logTun("USB slow write elapsedMs=\(ms) bytes=\(n) queued=\(queued)")
        }
        return (bytes: n, kr: kr)
    }

    func recv() throws -> Frame {
        readLock.lock()
        defer { readLock.unlock() }
        if isDead { throw LinkError.message(failure) }
        if let frame = try inbox.takeFrame() { return frame }
        throw LinkError.message("USB incomplete frame")
    }

    private func pull(timeoutMs: Int32) throws -> Frame? {
        readLock.lock()
        defer { readLock.unlock() }
        if let frame = try inbox.takeFrame() { return frame }
        if !readChunk(timeoutMs: timeoutMs) { return nil }
        if isDead { throw LinkError.message(failure) }
        return try inbox.takeFrame()
    }

    /// Appends one USB transfer. Returns false only on a timeout with no new bytes.
    private func readChunk(timeoutMs: Int32) -> Bool {
        if isDead || dev == nil {
            markDead()
            return true
        }
        var kr: Int32 = 0
        let n: Int32 = readScratch.withUnsafeMutableBytes { raw in
            guard let base = raw.baseAddress, let dev else { return -1 }
            return spefi_aoa_read(dev, base, Int32(raw.count), timeoutMs, &kr)
        }
        if n < 0 {
            let reason = "USB read failed kr=0x\(String(UInt32(bitPattern: kr), radix: 16))"
            markDead(reason)
            logTun(reason)
            return true
        }
        if n == 0 { return false }
        readScratch.withUnsafeBufferPointer { buf in
            inbox.append(buf, count: Int(n))
        }
        return true
    }
}
