import Foundation

/// Separates absent-device USB scans from accessory handshake failures and
/// rate-limits USBDeviceReEnumerate so Android has time to open /dev/usb_accessory.
struct AoaRecovery {
    static let helloAckWindow: TimeInterval = 2.5
    static let resetCooldownSeconds: TimeInterval = 8.0

    private var handshakeFailures = 0
    private var scanFailures = 0
    private var resetPending = false
    private var lastReset: TimeInterval?

    mutating func requestReset() {
        resetPending = true
    }

    func canReset(now: TimeInterval) -> Bool {
        guard resetPending else { return false }
        guard let last = lastReset else { return true }
        return now - last >= Self.resetCooldownSeconds
    }

    /// Call after attempting `spefi_aoa_reset`. Only consumes the cooldown if an
    /// accessory device was actually present (`attempted == true`).
    mutating func recordReset(now: TimeInterval, attempted: Bool) {
        resetPending = false
        handshakeFailures = 0
        if attempted {
            lastReset = now
        }
    }

    mutating func failedScan() -> TimeInterval {
        scanFailures = min(4, scanFailures + 1)
        return min(3.0, 0.8 * Double(scanFailures))
    }

    /// A clean timeout has already spent the full retry window on the same pipe.
    /// A failed write never needs that grace period either. When a USB reset is
    /// already permitted, proceed immediately without sleeping first.
    mutating func failedHello(_ error: AoaHelloError, now: TimeInterval) -> TimeInterval {
        let retryDelay = failedHandshake(quick: true)
        if canReset(now: now) { return 0 }
        return retryDelay
    }

    mutating func failedHandshake(quick: Bool = false) -> TimeInterval {
        scanFailures = 0
        handshakeFailures = min(2, handshakeFailures + 1)
        if quick || handshakeFailures >= 2 {
            requestReset()
        }
        return quick ? 0.6 : 1.0
    }

    mutating func connected() {
        handshakeFailures = 0
        scanFailures = 0
        resetPending = false
    }
}

/// Serializes reader publication, restart admission and terminal shutdown.
/// Never perform USB, route or file I/O under this lock.
final class HelperState {
    private let lock = NSLock()
    private var terminal = false
    private var eligible = false
    private var pending = false
    private var serial = 0

    var stopping: Bool { lock.withLock { terminal } }
    var paused: Bool { lock.withLock { terminal || pending } }
    var generation: Int { lock.withLock { serial } }
    var canRestart: Bool { lock.withLock { eligible } }

    func publish(fast: Bool, start: () -> Void) -> Bool {
        lock.withLock {
            guard !terminal else { return false }
            serial += 1
            eligible = fast
            pending = false
            start()
            return true
        }
    }

    func requestRestart() -> Bool {
        lock.withLock {
            guard eligible && !terminal else { return false }
            eligible = false
            pending = true
            return true
        }
    }

    func takeRestart() -> Bool {
        lock.withLock {
            defer { pending = false }
            return pending && !terminal
        }
    }

    func retire() { lock.withLock { eligible = false; pending = false } }
    func beginStop() { lock.withLock { terminal = true; eligible = false; pending = false } }
}
