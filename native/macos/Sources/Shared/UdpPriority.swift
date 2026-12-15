struct UdpPriority {
    private static let bucketNs: UInt64 = 31_250_000
    private var counts = [Int](repeating: 0, count: 33)
    private var tick: UInt64?
    private var total = 0

    // The oldest partial bucket is included conservatively.
    mutating func isRealtime(port: UInt16, bytes: Int, now: UInt64) -> Bool {
        if port == 53 { return true }
        let current = now / Self.bucketNs
        if let tick, current > tick {
            if current - tick >= counts.count {
                counts = [Int](repeating: 0, count: counts.count)
                total = 0
            } else {
                for expired in (tick + 1)...current {
                    let index = Int(expired % UInt64(counts.count))
                    total -= counts[index]
                    counts[index] = 0
                }
            }
        }
        tick = current
        counts[Int(current % UInt64(counts.count))] += bytes
        total += bytes
        return bytes <= 1400 && total <= 512 * 1024
    }
}
