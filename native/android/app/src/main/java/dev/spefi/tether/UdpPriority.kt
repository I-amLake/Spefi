package dev.spefi.tether

/** One flow's rolling second of bytes, including the oldest partial bucket. */
internal class UdpPriority {
    private val counts = IntArray(33)
    private var tick: Long? = null
    private var total = 0

    fun isRealtime(port: Int, bytes: Int, now: Long): Boolean {
        if (port == 53) return true
        val current = Math.floorDiv(now, 31_250_000L)
        val previous = tick
        if (previous != null && current > previous) {
            if (current - previous >= counts.size) {
                counts.fill(0)
                total = 0
            } else {
                for (expired in (previous + 1)..current) {
                    val index = Math.floorMod(expired, counts.size.toLong()).toInt()
                    total -= counts[index]
                    counts[index] = 0
                }
            }
        }
        tick = current
        counts[Math.floorMod(current, counts.size.toLong()).toInt()] += bytes
        total += bytes
        return bytes <= 1400 && total <= 512 * 1024
    }
}
