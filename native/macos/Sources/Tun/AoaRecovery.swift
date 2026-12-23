import Foundation

/// Separates absent-device USB scans from accessory handshake failures and
/// rate-limits USBDeviceReEnumerate so Android has time to open /dev/usb_accessory.
struct AoaRecovery {
    static let helloAckWindow: TimeInterval = 2.5
    static let resetCooldownSeconds: TimeInterval = 8.0

    private var handshakeFailures = 0
    private var scanFailures = 0
    private var fastUntil: TimeInterval = 0
    private var drops: [TimeInterval] = []
    private var resetPending = false
    private var lastReset: TimeInterval?
    static let routeGrace: TimeInterval = 6
    static let quickScan: TimeInterval = 0.175

    mutating func unexpectedDrop(now: TimeInterval) {
        scanFailures = 0
        fastUntil = now + 3
        drops = Array(drops.suffix(2)) + [now]
    }

    func frequentDrops(now: TimeInterval) -> Bool {
        drops.count == 3 && now - drops[0] <= 90
    }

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

    mutating func failedScan(now: TimeInterval = ProcessInfo.processInfo.systemUptime) -> TimeInterval {
        if now < fastUntil { return Self.quickScan }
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

    mutating func failedHandshake(quick: Bool = false, now: TimeInterval = ProcessInfo.processInfo.systemUptime) -> TimeInterval {
        scanFailures = 0
        handshakeFailures = min(2, handshakeFailures + 1)
        if quick || handshakeFailures >= 2 {
            requestReset()
        }
        // The device may disappear again during HELLO. Give the first retry
        // a chance to complete before the held routes expire, without a reset storm.
        if !quick, handshakeFailures == 1, fastUntil > 0, let drop = drops.last, now - drop < Self.routeGrace {
            return Self.quickScan
        }
        return quick ? 0.6 : 1.0
    }

    mutating func connected() {
        fastUntil = 0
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

/// Owns one set of routes across short interruptions. The timer runs on a
/// separate queue because USB discovery and HELLO may block the helper loop.
/// Restore and install are serialized so a late restore cannot erase new DNS.
final class RouteLifetime<Routes: AnyObject> {
    private let lock = NSLock()
    private var current: Routes?
    private var deadline: DispatchTime?
    private var expiry: DispatchWorkItem?
    private var generation = 0
    private let restore: (Routes) -> Void

    init(restore: @escaping (Routes) -> Void) { self.restore = restore }

    func acquire(stopping: () -> Bool, create: () throws -> Routes) throws -> (Routes, Bool) {
        try lock.withLock {
            guard !stopping() else { throw LinkError.message("Stopping") }
            if let current, let deadline, DispatchTime.now() < deadline {
                cancelLocked()
                return (current, true)
            }
            restoreLocked()
            guard !stopping() else { throw LinkError.message("Stopping") }
            let routes = try create()
            current = routes
            return (routes, false)
        }
    }

    func hold(until deadline: DispatchTime) {
        lock.withLock {
            guard current != nil, self.deadline == nil else { return }
            self.deadline = deadline
            let token = generation
            let item = DispatchWorkItem { [weak self] in self?.expire(token) }
            expiry = item
            DispatchQueue.global(qos: .userInitiated).asyncAfter(deadline: deadline, execute: item)
        }
    }

    private func expire(_ token: Int) {
        lock.withLock {
            guard token == generation, deadline != nil else { return }
            restoreLocked()
        }
    }

    func teardown() { lock.withLock { restoreLocked() } }

    private func cancelLocked() {
        generation &+= 1
        expiry?.cancel()
        expiry = nil
        deadline = nil
    }

    private func restoreLocked() {
        cancelLocked()
        if let current { restore(current) }
        current = nil
    }
}

/// Only for explicit process shutdown. Never abandon route restoration.
/// The USB workers retain their link even if a driver call ignores its timeout.
enum HelperShutdown {
    static func finish(restore: @escaping () -> Void, notify: @escaping () -> Void,
                       close: @escaping () -> Void) -> Bool {
        let start = DispatchTime.now()
        let restored = DispatchSemaphore(value: 0)
        let notified = DispatchSemaphore(value: 0)
        let usb = DispatchGroup()
        Thread.detachNewThread {
            restore()
            restored.signal()
        }
        usb.enter()
        Thread.detachNewThread {
            notify()
            notified.signal()
            usb.leave()
        }
        if notified.wait(timeout: start + .milliseconds(450)) == .timedOut {
            logTun("Disconnect exceeded 450 ms, closing the link")
        }
        usb.enter()
        Thread.detachNewThread {
            close()
            usb.leave()
        }
        restored.wait()
        return usb.wait(timeout: start + .milliseconds(1500)) == .success
    }
}
