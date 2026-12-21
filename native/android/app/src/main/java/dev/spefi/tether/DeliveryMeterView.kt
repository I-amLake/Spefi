package dev.spefi.tether

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.util.AttributeSet
import android.view.View
import android.view.animation.DecelerateInterpolator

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

/**
 * Chamfered 16-segment delivery meter. Draws only when the reading changes.
 */
class DeliveryMeterView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
) : View(context, attrs) {

    private val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#141A21")
    }
    private val path = Path()
    private val reading = MeterReading(Color.parseColor("#3A414C"))
    private var animation: android.animation.AnimatorSet? = null

    fun setReading(percent: Int, color: Int) {
        if (!reading.update(percent, color)) {
            if (animation?.isRunning == true && !ValueAnimator.areAnimatorsEnabled()) settle()
            return
        }
        animation?.cancel()
        if (!ValueAnimator.areAnimatorsEnabled()) {
            settle()
            return
        }
        val fill = ValueAnimator.ofFloat(reading.shown, reading.target.toFloat()).apply {
            addUpdateListener { reading.shown = it.animatedValue as Float; invalidate() }
        }
        val tint = ValueAnimator.ofArgb(reading.tone, color).apply {
            addUpdateListener { reading.tone = it.animatedValue as Int; invalidate() }
        }
        animation = android.animation.AnimatorSet().apply {
            playTogether(fill, tint)
            duration = 300
            interpolator = DecelerateInterpolator(1.6f)
            start()
        }
    }

    fun settle() {
        animation?.cancel()
        animation = null
        reading.settle()
        invalidate()
    }

    override fun onDetachedFromWindow() {
        settle()
        super.onDetachedFromWindow()
    }

    override fun onDraw(canvas: Canvas) {
        val segments = 16
        val gap = dp(3f)
        val chamfer = height * 0.42f
        val totalGap = gap * (segments - 1)
        val segW = (width - totalGap) / segments
        if (segW <= 1f) return
        val filled = reading.shown / 100f * segments
        val top = 0f
        val bottom = height.toFloat()
        for (i in 0 until segments) {
            val left = i * (segW + gap)
            val amount = (filled - i).coerceIn(0f, 1f)
            drawChamfer(canvas, left, top, left + segW, bottom, chamfer, trackPaint)
            if (amount > 0.01f) {
                fillPaint.color = reading.tone
                val right = left + segW * amount
                canvas.save()
                canvas.clipRect(left, top, right, bottom)
                drawChamfer(canvas, left, top, left + segW, bottom, chamfer, fillPaint)
                canvas.restore()
            }
        }
    }

    private fun drawChamfer(
        canvas: Canvas,
        left: Float,
        top: Float,
        right: Float,
        bottom: Float,
        chamfer: Float,
        paint: Paint,
    ) {
        val cut = chamfer.coerceAtMost((right - left) * 0.45f)
        path.rewind()
        path.moveTo(left + cut, top)
        path.lineTo(right, top)
        path.lineTo(right - cut, bottom)
        path.lineTo(left, bottom)
        path.close()
        canvas.drawPath(path, paint)
    }

    private fun dp(value: Float): Float = value * resources.displayMetrics.density
}
