package dev.spefi.tether

import android.content.Context
import android.graphics.*
import android.os.SystemClock
import kotlin.math.*
import android.util.AttributeSet
import android.view.View

internal class MeterReading(initialColor: Int) {
    var target = 0
    var targetColor = initialColor
    var shown = 0f
    var tone = initialColor

    fun update(percent: Int, color: Int): Boolean {
        val next = percent.coerceIn(0, 100)
        if (next == target && color == targetColor) return false
        target = next
        targetColor = color
        return true
    }

    fun settle() {
        shown = target.toFloat()
        tone = targetColor
    }
}

// Frame callbacks are owned by visible views only. The activity also disables
// scheduling synchronously on stop, including when the window remains attached.
abstract class PulseView(context: Context, attrs: AttributeSet?) : View(context, attrs) {
    protected val d = resources.displayMetrics.density
    protected val p = Paint(Paint.ANTI_ALIAS_FLAG)
    var running = false
        set(value) {
            if (field == value) return
            field = value
            invalidate()
        }
    protected fun next() {
        if (running && isShown && windowVisibility == VISIBLE) postInvalidateOnAnimation()
    }
}

class DeliveryMeterView(context: Context, attrs: AttributeSet?) : PulseView(context, attrs) {
    private val reading = MeterReading(context.getColor(R.color.live))
    private val samples = FloatArray(12)
    private var last = -1f
    private var changed = 0L
    private val path = Path()
    private val dash = Array(32) { DashPathEffect(floatArrayOf(5*d, 5*d), -it * 10*d / 32) }
    private var wash: LinearGradient? = null
    private val grid = context.getColor(R.color.hairline)

    fun setReading(speed: Double, pct: Int, color: Int) {
        if (reading.update(pct, color)) {
            reading.settle()
            wash = null
        }
        val value = speed.toFloat().coerceAtLeast(0f)
        if (value != last) {
            if (value == 0f) samples.fill(0f) else samples.copyInto(samples, 0, 1)
            samples[samples.lastIndex] = value
            last = value
            changed = SystemClock.uptimeMillis()
        }
        invalidate()
    }

    fun settle() {
        running = false
        samples.fill(0f)
        last = -1f
    }

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) { wash = null }

    override fun onDraw(canvas: Canvas) {
        val now = SystemClock.uptimeMillis()
        val t = if (running) (now % 60000) / 1000f else 0f
        val slide = if (running) ((now - changed) / 480f).coerceIn(0f, 1f) else 1f
        val w = width - 24*d
        val h = height.toFloat()
        val tone = reading.tone
        p.color = grid
        p.strokeWidth = d * 0.6f
        for (i in 1..7) canvas.drawLine(width*i/8f, 0f, width*i/8f, h-2*d, p)
        for (i in 1..3) canvas.drawLine(d, h*i/4, width-d, h*i/4, p)
        val peak = max(10f, samples.max())
        path.rewind()
        var y = 0f
        for (i in 0..96) {
            val f = i / 96f
            val pos = 4f + f*6 + slide
            val j = min(10, pos.toInt())
            val u = pos-j
            val value = (samples[j] + (samples[j+1]-samples[j])*u*u*(3-2*u)) / peak
            val ripple = sin(f*13 - t*1.2f)*0.09f + sin(f*5 + t)*0.04f
            y = h * (0.78f - 0.55f*value - min(1f, value*4)*ripple)
            if (i == 0) path.moveTo(d,y) else path.lineTo(w*f,y)
        }
        p.color = tone
        p.style = Paint.Style.STROKE
        p.strokeCap = Paint.Cap.ROUND
        p.strokeWidth = d*2
        p.pathEffect = dash[if (running) ((now/30)%32).toInt() else 0]
        canvas.drawPath(path,p)
        p.pathEffect = null
        path.lineTo(w,h-d)
        path.lineTo(d,h-d)
        path.close()
        p.style = Paint.Style.FILL
        if (wash == null) wash = LinearGradient(0f,0f,0f,h,tone and 0xffffff or 0x70000000,tone and 0xffffff,Shader.TileMode.CLAMP)
        p.shader = wash
        canvas.drawPath(path,p)
        p.shader = null
        p.color = tone
        p.alpha = 48
        canvas.drawCircle(w,y,12*d,p)
        p.color = Color.WHITE
        canvas.drawCircle(w,y,7*d,p)
        p.color = tone
        canvas.drawCircle(w,y,5*d,p)
        next()
    }
}
