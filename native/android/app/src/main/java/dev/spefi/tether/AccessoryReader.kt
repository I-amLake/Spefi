package dev.spefi.tether

import java.io.EOFException
import java.io.IOException
import java.io.InputStream

/**
 * Accessory InputStream rule: one read must ask for at least 16 KB.
 * Android drops the rest of a USB packet when the read is shorter than the
 * packet. Frame headers are parsed from this buffer. Never read 4 bytes
 * directly from the accessory stream.
 */
class AccessoryReader(private val input: InputStream) {
    private val chunk = ByteArray(32 * 1024)
    private var buf = ByteArray(64 * 1024)
    private var start = 0
    private var end = 0

    fun readFrame(): Protocol.Frame {
        while (true) {
            val available = end - start
            if (available >= 4) {
                val bodyLen = Protocol.read32(buf, start)
                if (bodyLen < 5 || bodyLen > Protocol.MAX_BODY) {
                    throw IOException("bad frame length $bodyLen")
                }
                val total = 4 + bodyLen
                if (available >= total) {
                    val type = buf[start + 4].toInt() and 0xFF
                    val id = Protocol.read32(buf, start + 5)
                    val payload = if (bodyLen == 5) {
                        ByteArray(0)
                    } else {
                        buf.copyOfRange(start + 9, start + total)
                    }
                    start += total
                    if (start == end) {
                        start = 0
                        end = 0
                    } else if (start >= chunk.size) {
                        compact()
                    }
                    return Protocol.Frame(type, id, payload)
                }
            }
            val n = readChunk()
            if (buf.size - end < n) {
                compact()
                if (buf.size - end < n) buf = buf.copyOf(end + n)
            }
            chunk.copyInto(buf, end, 0, n)
            end += n
        }
    }

    private fun readChunk(): Int {
        while (true) {
            val n = input.read(chunk)
            if (n < 0) throw EOFException()
            if (n > 0) return n
        }
    }

    private fun compact() {
        if (start == 0) return
        buf.copyInto(buf, 0, start, end)
        end -= start
        start = 0
    }
}
