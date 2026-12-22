package dev.spefi.tether

import android.content.Context
import android.graphics.*
import android.os.SystemClock
import android.util.AttributeSet
import android.view.View
import kotlin.math.*

/** One glint per offer. Never implies download progress. */
class UpdateButton(context: Context, attrs: AttributeSet?) : androidx.appcompat.widget.AppCompatButton(context, attrs) {
    private val stripe = Paint(Paint.ANTI_ALIAS_FLAG)
    private val transform = Matrix()
    private val radius = 18f * resources.displayMetrics.density
    private val sweep = android.animation.ValueAnimator.ofFloat(0f, 1f).apply {
        duration = 480
        addUpdateListener { invalidate() }
    }
    fun highlight() = sweep.start()
    fun stopHighlight() = sweep.cancel()

    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        super.onSizeChanged(w,h,oldw,oldh)
        if (w > 0) stripe.shader = LinearGradient(0f,0f,w*0.32f,0f,
            intArrayOf(0,0x55ffc64a,0),null,Shader.TileMode.CLAMP)
    }
    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        if (!sweep.isRunning) return
        transform.setTranslate(width * (1.32f*sweep.animatedFraction - 0.32f), 0f)
        stripe.shader?.setLocalMatrix(transform)
        val inset = 6f * resources.displayMetrics.density
        canvas.drawRoundRect(0f,inset,width.toFloat(),height-inset,radius,radius,stripe)
    }
}

class LightSweep(context: Context, attrs: AttributeSet?) : PulseView(context, attrs) {
    private var began = 0L
    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        // This decorative overlay follows the button's measured label and minHeight.
        setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), resolveSize(0, heightMeasureSpec))
    }
    private val matrix = Matrix()
    private val gradient = LinearGradient(0f,0f,86*d,0f,if (id == R.id.rim) intArrayOf(0, context.getColor(R.color.brand_orange), context.getColor(R.color.brand_blue), 0) else intArrayOf(0,0xbdffffff.toInt(),0),null,Shader.TileMode.CLAMP)
    private var edge: LinearGradient? = null
    override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
        edge = LinearGradient(0f,0f,w.toFloat(),0f,context.getColor(R.color.live),context.getColor(R.color.brand_blue),Shader.TileMode.CLAMP)
    }
    override fun onDraw(canvas: Canvas) {
        if (id == R.id.edge) {
            p.shader = edge
            canvas.drawRect(0f,0f,width.toFloat(),height.toFloat(),p)
        }
        if (!running) return
        if (began == 0L) began = SystemClock.uptimeMillis()
        val elapsed = SystemClock.uptimeMillis() - began
        val t = if (id == R.id.intro_light) ((elapsed-190)/290f).coerceIn(0f,1f) else elapsed % 1400 / 1400f
        matrix.setTranslate((width+86*d)*t - 86*d,0f)
        gradient.setLocalMatrix(matrix)
        p.shader = gradient
        if (id == R.id.rim) {
            p.style = Paint.Style.STROKE
            p.strokeWidth = d*2
            canvas.drawRoundRect(d,d,width-d,height-d,14*d,14*d,p)
        } else canvas.drawRect(0f,0f,width.toFloat(),height.toFloat(),p)
        next()
    }
}

class ThemeSwitch(context: Context, attrs: AttributeSet?) : View(context,attrs) {
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    var position = if (resources.configuration.isNight()) 1f else 0f
        set(value) { field=value; invalidate() }

    override fun onDraw(canvas: Canvas) {
        val d = resources.displayMetrics.density
        canvas.scale(d,d)
        p.color = context.getColor(R.color.surface_subtle)
        canvas.drawRoundRect(2f,5f,74f,43f,19f,19f,p)
        p.color = context.getColor(R.color.surface)
        canvas.drawCircle(21f+34*position,24f,16f,p)
        val muted = context.getColor(R.color.ink_secondary)
        p.color = if (position < 0.5f) context.getColor(R.color.brand_orange) else muted
        canvas.save()
        canvas.rotate(position*75,21f,24f)
        canvas.drawCircle(21f,24f,5f,p)
        p.strokeWidth = 1.6f
        p.strokeCap = Paint.Cap.ROUND
        repeat(8) {
            canvas.drawLine(21f,16f,21f,14f,p)
            canvas.rotate(45f,21f,24f)
        }
        canvas.restore()
        canvas.rotate((position-1)*50,55f,24f)
        p.color = if (position > 0.5f) context.getColor(R.color.ink_primary) else muted
        canvas.drawCircle(55f,24f,9f,p)
        p.color = context.getColor(if (position > 0.5f) R.color.surface else R.color.surface_subtle)
        canvas.drawCircle(59f,20f,8f,p)
    }
}

internal fun android.content.res.Configuration.isNight() =
    uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK == android.content.res.Configuration.UI_MODE_NIGHT_YES

class Gear(context: Context, attrs: AttributeSet?) : View(context,attrs) {
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    override fun onDraw(canvas: Canvas) {
        canvas.scale(width/48f,height/48f)
        p.color = context.getColor(R.color.surface_subtle)
        canvas.drawCircle(24f,24f,20f,p)
        p.color = context.getColor(R.color.ink_secondary)
        p.style = Paint.Style.STROKE
        p.strokeWidth = 2f
        canvas.drawCircle(24f,24f,7.5f,p)
        canvas.drawCircle(24f,24f,3f,p)
        p.strokeWidth = 3.2f
        repeat(8) {
            canvas.drawLine(24f,14f,24f,17f,p)
            canvas.rotate(45f,24f,24f)
        }
        p.style = Paint.Style.FILL
    }
}

class CableArt(context: Context, attrs: AttributeSet?) : View(context,attrs) {
    private val p = Paint(Paint.ANTI_ALIAS_FLAG)
    private val screen = LinearGradient(63f,20f,138f,65f,intArrayOf(
        context.getColor(R.color.brand_orange), context.getColor(R.color.surface),
        context.getColor(R.color.brand_blue)),null,Shader.TileMode.CLAMP)
    private val cable = Path().apply {
        moveTo(139f,67f)
        lineTo(174f,67f)
        cubicTo(190f,67f,190f,48f,174f,48f)
        lineTo(163f,48f)
        cubicTo(150f,48f,150f,29f,163f,29f)
        lineTo(177f,29f)
    }
    override fun onDraw(canvas: Canvas) {
        val scale = min(width/256f,height/98f)
        canvas.translate((width-256*scale)/2,(height-98*scale)/2)
        canvas.scale(scale,scale)
        val orange = context.getColor(R.color.brand_orange)
        val blue = context.getColor(R.color.brand_blue)
        val ink = context.getColor(R.color.ink_primary)
        val shell = context.getColor(R.color.surface)
        p.style = Paint.Style.FILL
        for (i in 0..5) {
            val left = i < 3
            val x = if (left) 9f + (i%3)*12 else 247f - (i%3)*12
            val y = 48f + (i%3-1)*17
            p.color = if (left) blue else orange
            p.alpha = 36
            canvas.drawCircle(x,y,6f,p)
            p.alpha = 240
            canvas.drawCircle(x,y,2.7f,p)
            p.alpha = 100
            p.strokeWidth = 1.2f
            canvas.drawLine(x,y,if (left) 64f else 199f,y,p)
        }
        p.strokeWidth=2f
        fun box(x:Float,y:Float,w:Float,h:Float,r:Float,fill:Int) {
            p.style=Paint.Style.FILL
            p.color=fill
            canvas.drawRoundRect(x,y,x+w,y+h,r,r,p)
            p.style=Paint.Style.STROKE
            p.color=ink
            canvas.drawRoundRect(x,y,x+w,y+h,r,r,p)
        }
        box(59f,16f,84f,53f,6f,shell)
        p.shader=screen
        p.style=Paint.Style.FILL
        canvas.drawRoundRect(63f,20f,139f,65f,3f,3f,p)
        p.shader=null
        box(50f,67f,102f,9f,4f,shell)
        canvas.drawLine(92f,70f,110f,70f,p)
        p.strokeWidth=6f
        canvas.drawPath(cable,p)
        p.color=orange
        p.strokeWidth=2f
        canvas.drawPath(cable,p)
        box(194f,25f,10f,8f,2f,shell)
        box(176f,22f,20f,14f,3f,orange)
    }
}

// The suffix is a sibling, so only the number moves during a reading change.
class RollingSpeed(context: Context, attrs: AttributeSet?) : androidx.appcompat.widget.AppCompatTextView(context, attrs) {
    private var old = ""
    private var progress = 1f
    private val roll = android.animation.ValueAnimator.ofFloat(0f,1f).apply {
        duration = 230
        addUpdateListener {
            progress = it.animatedValue as Float
            invalidate()
        }
    }

    fun stopRoll() {
        roll.cancel()
        progress = 1f
        invalidate()
    }

    fun show(value: String, animate: Boolean) {
        if (text.toString() == value) return
        stopRoll()
        old = text.toString()
        text = value
        if (animate && isShown) roll.start()
    }

    override fun onDraw(canvas: Canvas) {
        if (progress >= 1f) {
            super.onDraw(canvas)
            return
        }
        val original = paint.color
        paint.color = currentTextColor
        canvas.drawText(old, paddingLeft.toFloat(), baseline - progress * height, paint)
        paint.color = original
        canvas.save()
        canvas.translate(0f, (1-progress)*height)
        super.onDraw(canvas)
        canvas.restore()
    }

    override fun onDetachedFromWindow() {
        stopRoll()
        super.onDetachedFromWindow()
    }
}
