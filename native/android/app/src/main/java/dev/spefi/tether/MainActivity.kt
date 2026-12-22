package dev.spefi.tether

import android.Manifest
import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.app.ActivityManager
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.ServiceConnection
import android.content.pm.PackageManager
import android.graphics.*
import android.graphics.drawable.GradientDrawable
import android.content.res.Configuration
import android.view.ContextThemeWrapper
import android.view.LayoutInflater
import android.widget.ScrollView
import android.widget.FrameLayout
import androidx.core.view.isVisible
import android.hardware.usb.UsbAccessory
import android.hardware.usb.UsbManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.view.MotionEvent
import android.view.animation.OvershootInterpolator
import android.transition.AutoTransition
import android.transition.TransitionManager
import android.view.animation.DecelerateInterpolator
import android.widget.CheckBox
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import com.google.android.material.materialswitch.MaterialSwitch
import java.util.Locale

class MainActivity : AppCompatActivity() {
    private class Views(activity: MainActivity) {
        val root = activity.findViewById<ViewGroup>(R.id.root)
        val body = activity.findViewById<ViewGroup>(R.id.body)
        val theme_switch = activity.findViewById<ThemeSwitch>(R.id.theme_switch)
        val debug_toggle = activity.findViewById<View>(R.id.debug_toggle)
        val scroll = activity.findViewById<ScrollView>(R.id.scroll)
        val status_row = activity.findViewById<View>(R.id.status_row)
        val status = activity.findViewById<TextView>(R.id.status)
        val update_button = activity.findViewById<UpdateButton>(R.id.update_button)
        val meter_pct = activity.findViewById<TextView>(R.id.meter_pct)
        val content = activity.findViewById<View>(R.id.content)
        val upper_gap = activity.findViewById<View>(R.id.upper_gap)
        val idle = activity.findViewById<View>(R.id.idle)
        val art = activity.findViewById<View>(R.id.art)
        val headline = activity.findViewById<TextView>(R.id.headline)
        val detail = activity.findViewById<TextView>(R.id.detail)
        val lower_gap = activity.findViewById<View>(R.id.lower_gap)
        val hero = activity.findViewById<View>(R.id.hero)
        val edge = activity.findViewById<LightSweep>(R.id.edge)
        val meter_mbps = activity.findViewById<RollingSpeed>(R.id.meter_mbps)
        val meter_view = activity.findViewById<DeliveryMeterView>(R.id.meter_view)
        val weak = activity.findViewById<TextView>(R.id.weak)
        val details = activity.findViewById<View>(R.id.details)
        val expand = activity.findViewById<View>(R.id.expand)
        val delivery = activity.findViewById<TextView>(R.id.delivery)
        val streams = activity.findViewById<TextView>(R.id.streams)
        val chevron = activity.findViewById<TextView>(R.id.chevron)
        val extra = activity.findViewById<View>(R.id.extra)
        val rtt = activity.findViewById<TextView>(R.id.rtt)
        val link_detail = activity.findViewById<TextView>(R.id.link_detail)
        val raw = activity.findViewById<TextView>(R.id.raw)
        val debug_panel = activity.findViewById<View>(R.id.debug_panel)
        val sounds = activity.findViewById<CheckBox>(R.id.sounds)
        val haptics = activity.findViewById<CheckBox>(R.id.haptics)
        val reduce_motion = activity.findViewById<CheckBox>(R.id.reduce_motion)
        val adb_fallback = activity.findViewById<CheckBox>(R.id.adb_fallback)
        val adb_hint = activity.findViewById<TextView>(R.id.adb_hint)
        val bg_card = activity.findViewById<View>(R.id.bg_card)
        val bg_subtitle = activity.findViewById<TextView>(R.id.bg_subtitle)
        val bg_switch = activity.findViewById<MaterialSwitch>(R.id.bg_switch)
        val engineer_detail = activity.findViewById<TextView>(R.id.engineer_detail)
        val metrics = activity.findViewById<TextView>(R.id.metrics)
        val background_button = activity.findViewById<TextView>(R.id.background_button)
        val toggle = activity.findViewById<View>(R.id.toggle)
        val toggle_text = activity.findViewById<TextView>(R.id.toggle_text)
        val rim = activity.findViewById<LightSweep>(R.id.rim)
        val intro_orange = activity.findViewById<View>(R.id.intro_orange)
        val intro_blue = activity.findViewById<View>(R.id.intro_blue)
        val intro_light = activity.findViewById<LightSweep>(R.id.intro_light)
        val intro_overlay = activity.findViewById<View>(R.id.intro_overlay)
        val intro_content = activity.findViewById<View>(R.id.intro_content)
        val shimmer = activity.findViewById<LightSweep>(R.id.shimmer)
    }

    private var foreground = false
    private var error: String? = null
    private var backgroundAllowed = false
    private var intro: ValueAnimator? = null
    private var themeChange: ValueAnimator? = null
    private val prefs by lazy { getSharedPreferences("appearance", MODE_PRIVATE) }
    private val feedback by lazy { Feedback(this, prefs) }
    private var startup = false
    private var userAction: Action? = null
    private val motion get() = foreground && !prefs.getBoolean("reduce_motion", false) && ValueAnimator.areAnimatorsEnabled() &&
        Settings.Global.getFloat(contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) > 0f
    private fun color(id: Int) = views.root.context.getColor(id)
    private fun pill(fill: Int, border: Int = fill, radius: Int = 40) = GradientDrawable().apply {
        setColor(fill)
        cornerRadius = dp(radius).toFloat()
        setStroke(dp(1), border)
    }
    private fun dot(tone: Int, size: Int = 9) = GradientDrawable().apply {
        shape = GradientDrawable.OVAL
        setColor(tone)
        setBounds(0,0,dp(size),dp(size))
    }

    private lateinit var views: Views
    private enum class Action { STARTING, STOPPING, AWAITING_USB_PERMISSION }
    private var pending: Action? = null
    private var previousSnapshot: TetherService.Snapshot? = null
    private var previousAdb = false
    private var previousMotion = true
    private var lastTone = 0
    private val refresh = Runnable { render() }
    private val timeout = Runnable {
        if (pending == Action.STARTING) error = "Check the USB cable and try again."
        clearAction()
        render()
    }
    private val handler = Handler(Looper.getMainLooper())
    private val tick = object : Runnable {
        override fun run() {
            render()
            handler.postDelayed(this, 400)
        }
    }

    private val connection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName?, binder: IBinder?) {
            previousSnapshot = null
            boundBinder = binder as? TetherService.LocalBinder
            render()
        }

        override fun onServiceDisconnected(name: ComponentName?) {
            clearAction()
            boundBinder = null
            render()
        }
    }

    private var boundBinder: TetherService.LocalBinder? = null
    private var permissionRegistered = false
    private var updatingBgSwitch = false
    private var appliedFace = Face.NONE
    private var shake: ObjectAnimator? = null
    private var breath: ValueAnimator? = null

    private var pendingUpdate: AppUpdate.Offer? = null
    private var updateCheckRunning = false
    private var checkingUpdates = false
    private var nextUpdateCheckAt = 0L
    private val updateCheck = Runnable { checkForUpdate() }


    private val permissionReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != ACTION_USB_PERMISSION) return
            val granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)
            val accessory = TetherService.accessoryExtra(intent)
            if (pending != Action.AWAITING_USB_PERMISSION) return
            if (granted && accessory != null) {
                dispatch(Action.STARTING) { startTether(accessory) }
            } else {
                error = "Allow USB access when prompted."
                clearAction()
                render()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        inflateScreen(prefs.getBoolean("dark", resources.configuration.isNight()))
        startup = savedInstanceState == null && !launched
        launched = true
        runIntroOverlay(startup)
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
        }
    }

    private fun inflateScreen(dark: Boolean) {
        val config = Configuration(resources.configuration)
        val night = if (dark) Configuration.UI_MODE_NIGHT_YES else Configuration.UI_MODE_NIGHT_NO
        config.uiMode = (config.uiMode and Configuration.UI_MODE_NIGHT_MASK.inv()) or night
        val themed = ContextThemeWrapper(createConfigurationContext(config), R.style.Theme_Spefi)
        val layout = LayoutInflater.from(themed).inflate(R.layout.activity_main, findViewById<ViewGroup>(android.R.id.content), false)
        setContentView(layout)
        views = Views(this)
        views.status_row.addOnLayoutChangeListener { _, left, _, right, _, oldLeft, _, oldRight, _ ->
            if (right - left != oldRight - oldLeft) fitStatus()
        }
        WindowCompat.getInsetsController(window, layout).apply {
            isAppearanceLightStatusBars = !dark
            isAppearanceLightNavigationBars = !dark
        }
        ViewCompat.setOnApplyWindowInsetsListener(views.root) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }
        ViewCompat.requestApplyInsets(layout)
        for (button in pressTargets()) attachSpringPress(button)
        views.toggle.setOnClickListener { toggle() }
        views.update_button.backgroundTintList = null
        views.background_button.backgroundTintList = null
        views.update_button.setOnClickListener { feedback.touch(it, R.raw.fx_press); installUpdate() }
        views.sounds.isChecked = prefs.getBoolean("sounds", true)
        views.haptics.isChecked = prefs.getBoolean("haptics", true)
        views.reduce_motion.isChecked = prefs.getBoolean("reduce_motion", false)
        views.sounds.setOnClickListener {
            val on = views.sounds.isChecked
            prefs.edit().putBoolean("sounds", on).apply()
            if (on) feedback.start(R.raw.fx_on) else feedback.release()
            feedback.touch(it)
        }
        views.haptics.setOnClickListener {
            val on = views.haptics.isChecked
            prefs.edit().putBoolean("haptics", on).apply()
            feedback.touch(it, if (on) R.raw.fx_on else R.raw.fx_off)
        }
        views.reduce_motion.setOnClickListener {
            val on = views.reduce_motion.isChecked
            prefs.edit().putBoolean("reduce_motion", on).apply()
            feedback.touch(it, if (on) R.raw.fx_on else R.raw.fx_off)
            if (on) { intro?.end(); themeChange?.end(); stopMotion() }
            previousSnapshot = null
            render()
        }
        views.adb_fallback.setOnClickListener {
            feedback.touch(it, if (views.adb_fallback.isChecked) R.raw.fx_on else R.raw.fx_off)
            render()
        }
        views.theme_switch.contentDescription = if (dark) "Use light mode" else "Use dark mode"
        views.theme_switch.setOnClickListener { feedback.touch(it, if (dark) R.raw.fx_light else R.raw.fx_dark); changeTheme(!dark) }
        views.debug_toggle.setOnClickListener {
            val open = !views.debug_panel.isVisible
            feedback.touch(it, if (open) R.raw.fx_open else R.raw.fx_close)
            transitionLayout()
            views.debug_panel.isVisible = open
            appliedFace = Face.NONE
            views.content.isVisible = !open
            previousSnapshot = null
            render()
            views.scroll.scrollTo(0,0)
            views.debug_toggle.contentDescription = if (open) "Close settings" else "Settings"
            if (motion) it.animate().rotation(if (open) 90f else 0f).setDuration(200).start()
        }
        views.expand.setOnClickListener {
            transitionLayout()
            views.extra.isVisible = !views.extra.isVisible
            feedback.touch(it, if (views.extra.isVisible) R.raw.fx_open else R.raw.fx_close)
            val angle = if (views.extra.isVisible) 180f else 0f
            if (motion) views.chevron.animate().rotation(angle).setDuration(200).start()
            else views.chevron.rotation = angle
        }
        views.background_button.setOnClickListener { openBackgroundSettings(!isBackgroundAllowed()) }
        val bgSwitch = views.bg_switch
        bgSwitch.setOnCheckedChangeListener { _, wantAllowed ->
            if (updatingBgSwitch) return@setOnCheckedChangeListener
            val realAllowed = isBackgroundAllowed()
            updatingBgSwitch = true
            bgSwitch.isChecked = realAllowed
            updatingBgSwitch = false
            openBackgroundSettings(wantAllowed)
        }
        views.bg_card.setOnClickListener {
            openBackgroundSettings(!isBackgroundAllowed())
        }
        syncBackgroundSwitch()
    }

    // Reinflate only the presentation. Keep permission callbacks, pending commands
    // and the service binding alive across the appearance change.
    private fun changeTheme(dark: Boolean) {
        if (themeChange?.isRunning == true) return
        prefs.edit().putBoolean("dark", dark).apply()
        val old = views
        val y = old.scroll.scrollY
        intro?.end()
        stopMotion()
        inflateScreen(dark)
        views.adb_fallback.isChecked = old.adb_fallback.isChecked
        views.extra.isVisible = old.extra.isVisible
        views.chevron.rotation = if (views.extra.isVisible) 180f else 0f
        views.debug_panel.isVisible = old.debug_panel.isVisible
        views.content.isVisible = !views.debug_panel.isVisible
        if (views.debug_panel.isVisible) views.debug_toggle.contentDescription = "Close settings"
        previousSnapshot = null
        appliedFace = Face.NONE
        renderUpdate()
        render()
        views.scroll.post { views.scroll.scrollTo(0, y) }
        if (!motion) return
        val parent = findViewById<FrameLayout>(android.R.id.content)
        parent.addView(old.root)
        old.root.importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
        old.root.isClickable = true
        val spring = android.view.animation.Interpolator { t ->
            // Damped step response, normalized to reach the endpoint at 220 ms.
            if (t >= 1f) 1f else (1 - kotlin.math.exp(-6.0*t) * (kotlin.math.cos(5.8*t) +
                1.035 * kotlin.math.sin(5.8*t))).toFloat()
        }
        themeChange = ValueAnimator.ofFloat(0f,1f).apply {
            duration = 220
            addUpdateListener {
                val f = it.animatedFraction
                old.root.alpha = 1-f
                val pos = spring.getInterpolation(f)
                views.theme_switch.position = if (dark) pos else 1-pos
                old.theme_switch.position = views.theme_switch.position
            }
            addListener(object : android.animation.AnimatorListenerAdapter() {
                override fun onAnimationEnd(animation: android.animation.Animator) { parent.removeView(old.root) }
            })
            start()
        }
    }

    private fun runIntroOverlay(cold: Boolean) {
        if (!cold || prefs.getBoolean("reduce_motion", false) || !ValueAnimator.areAnimatorsEnabled() ||
            Settings.Global.getFloat(contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f) == 0f) return
        views.intro_overlay.isVisible = true
        views.intro_orange.translationX = -dp(44).toFloat()
        views.intro_blue.translationX = dp(44).toFloat()
        views.shimmer.running = true
        views.intro_light.running = true
        val base = color(R.color.canvas)
        val tint = GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT,
            intArrayOf(Color.argb(35,238,143,16),0,Color.argb(40,62,180,247)))
        views.intro_overlay.background = android.graphics.drawable.LayerDrawable(arrayOf(
            android.graphics.drawable.ColorDrawable((base and 0xffffff) or (if (Build.VERSION.SDK_INT >= 31) 0xaa000000.toInt() else 0xee000000.toInt())),
            tint))
        if (Build.VERSION.SDK_INT >= 31) {
            val radius = dp(14).toFloat()
            views.body.setRenderEffect(RenderEffect.createBlurEffect(radius,radius,Shader.TileMode.CLAMP))
        }
        intro = ValueAnimator.ofFloat(0f,1f).apply {
            duration = 640
            interpolator = android.view.animation.LinearInterpolator()
            addUpdateListener {
                val f = ((it.animatedFraction-0.68f)/0.32f).coerceIn(0f,1f)
                views.intro_overlay.alpha = 1-f
                views.body.translationY = dp(5) * (1-f)
                val travel = (1f - it.animatedFraction / 0.52f).coerceAtLeast(0f)
                val offset = dp(44) * travel * travel
                views.intro_orange.translationX = -offset
                views.intro_blue.translationX = offset
                views.intro_content.scaleX = 1 - 0.08f*f
                views.intro_content.scaleY = views.intro_content.scaleX
                if (f > 0 && Build.VERSION.SDK_INT >= 31) views.body.setRenderEffect(null)
            }
            addListener(object : android.animation.AnimatorListenerAdapter() {
                override fun onAnimationEnd(animation: android.animation.Animator) {
                    views.intro_overlay.isVisible = false
                    views.shimmer.running = false
                    views.intro_light.running = false
                    if (Build.VERSION.SDK_INT >= 31) views.body.setRenderEffect(null)
                }
            })
            start()
        }
    }

    override fun onResume() {
        super.onResume()
        syncBackgroundSwitch()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            syncBackgroundSwitch()
            if (checkingUpdates) renderUpdate()
        }
    }

    override fun onStart() {
        super.onStart()
        foreground = true
        feedback.start(if (startup) R.raw.fx_start else 0)
        startup = false
        clearAction()
        val filter = IntentFilter(ACTION_USB_PERMISSION)
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(permissionReceiver, filter, RECEIVER_NOT_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(permissionReceiver, filter)
        }
        permissionRegistered = true
        bindService(Intent(this, TetherService::class.java), connection, Context.BIND_AUTO_CREATE)
        handler.post(tick)
        checkingUpdates = true
        renderUpdate()
        scheduleUpdateCheck()
    }

    override fun onStop() {
        clearAction()
        boundBinder = null
        foreground = false
        userAction = null
        feedback.release()
        intro?.end()
        themeChange?.end()
        stopMotion()
        handler.removeCallbacks(tick)
        checkingUpdates = false
        handler.removeCallbacks(updateCheck)
        appliedFace = Face.NONE
        if (permissionRegistered) {
            try {
                unregisterReceiver(permissionReceiver)
            } catch (_: Exception) {
            }
            permissionRegistered = false
        }
        try {
            unbindService(connection)
        } catch (_: Exception) {
        }
        super.onStop()
    }

    private fun scheduleUpdateCheck() {
        if (!checkingUpdates || updateCheckRunning) return
        val delay = (nextUpdateCheckAt - android.os.SystemClock.elapsedRealtime()).coerceAtLeast(0)
        handler.postDelayed(updateCheck, delay)
    }

    private fun checkForUpdate() {
        updateCheckRunning = true
        Thread({
            val result = runCatching { AppUpdate.check(applicationContext) }
            handler.post {
                updateCheckRunning = false
                val refreshDelay = result.fold(
                    onSuccess = { offer ->
                        pendingUpdate = offer
                        if (checkingUpdates) renderUpdate()
                        5 * 60_000L
                    },
                    onFailure = { error ->
                        Log.w("Spefi", "Update check failed; will retry", error)
                        30_000L
                    },
                )
                nextUpdateCheckAt = android.os.SystemClock.elapsedRealtime() + refreshDelay
                scheduleUpdateCheck()
            }
        }, "spefi-update-check").start()
    }

    private fun stopMotion() {
        views.update_button.stopHighlight()
        views.meter_view.settle()
        views.meter_mbps.stopRoll()
        shake?.cancel()
        views.edge.running = false
        views.rim.running = false
        views.shimmer.running = false
        views.intro_light.running = false
        breath?.cancel()
        breath = null
        TransitionManager.endTransitions(views.body)
        for (v in pressTargets() + listOf(views.status,views.toggle_text,views.edge,views.meter_mbps,views.chevron,views.idle)) {
            v.animate().cancel()
            v.scaleX = 1f
            v.scaleY = 1f
            v.alpha = 1f
            v.translationY = 0f
            v.translationX = 0f
        }
    }

    private fun renderUpdate() {
        val button = views.update_button
        val entering = !button.isVisible && pendingUpdate != null
        button.isVisible = pendingUpdate != null
        val version = pendingUpdate?.version.orEmpty()
        button.text = if (version.isEmpty()) getString(R.string.update) else getString(R.string.update_version,version)
        if (entering && motion) {
            button.highlight()
            button.translationY = dp(8).toFloat()
            button.alpha = 0f
            button.animate().translationY(0f).alpha(1f).setDuration(300).setInterpolator(OvershootInterpolator()).start()
        }
        fitStatus()
    }

    private fun fitStatus() {
        val row = views.status_row
        val width = row.width.takeIf { it > 0 } ?: dp(resources.configuration.screenWidthDp - 32)
        fun widthOf(v: TextView) = v.paint.measureText(v.text.toString()).toInt() + v.paddingLeft + v.paddingRight
        val other = if (views.meter_pct.isVisible) widthOf(views.meter_pct) + dp(8) else 0
        views.status.maxWidth = maxOf(dp(64), width - other - dp(4))
    }

    private fun installUpdate() {
        val offer = pendingUpdate ?: return
        try {
            AppUpdate.openDownload(this, offer)
        } catch (_: android.content.ActivityNotFoundException) {
            Toast.makeText(this, R.string.update_browser_missing, Toast.LENGTH_LONG).show()
        }
    }

    private fun transitionLayout() {
        if (views.body.isLaidOut && motion) {
            TransitionManager.beginDelayedTransition(views.body, AutoTransition().setDuration(200).setOrdering(android.transition.TransitionSet.ORDERING_TOGETHER))
        }
    }

    private fun pressTargets() = listOf(views.toggle, views.update_button, views.bg_card, views.debug_toggle, views.theme_switch, views.expand,
        views.background_button, views.bg_switch, views.adb_fallback,
        views.sounds, views.haptics, views.reduce_motion)

    // Observe only. The native view keeps click, keyboard and accessibility handling.
    @android.annotation.SuppressLint("ClickableViewAccessibility")
    private fun attachSpringPress(view: View, pressedScale: Float = 0.97f) {
        view.isSoundEffectsEnabled = false
        view.setOnTouchListener { target, event ->
            if (target.isEnabled && motion) {
                if (target === views.toggle && views.toggle_text.compoundDrawablesRelative[0] != null) {
                    val shift = if (event.actionMasked == MotionEvent.ACTION_DOWN) dp(3).toFloat() else 0f
                    views.toggle_text.animate().translationX(shift).setDuration(100).start()
                }
                when (event.actionMasked) {
                    MotionEvent.ACTION_DOWN -> target.animate().scaleX(pressedScale).scaleY(pressedScale)
                        .setInterpolator(DecelerateInterpolator()).setDuration(85).start()
                    MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> target.animate().scaleX(1f).scaleY(1f)
                        .setInterpolator(OvershootInterpolator(1.6f)).setDuration(180).start()
                }
            } else {
                target.animate().cancel()
                target.scaleX = 1f
                target.scaleY = 1f
            }
            false
        }
    }

    private fun clearAction() {
        handler.removeCallbacks(refresh)
        handler.removeCallbacks(timeout)
        pending = null
        previousSnapshot = null
    }

    private fun dispatch(action: Action, command: () -> Unit) {
        clearAction()
        error = null
        pending = action
        render()
        try {
            command()
            if (action == Action.AWAITING_USB_PERMISSION) {
                // Recover if a vendor USB dialog is dismissed without a permission broadcast.
                handler.postDelayed(timeout, 60_000)
            } else {
                handler.postDelayed(refresh, 60)
                handler.postDelayed(refresh, 180)
                handler.postDelayed(timeout, 4000)
            }
        } catch (e: RuntimeException) {
            error = "Check the cable and try again."
            clearAction()
            render()
            Toast.makeText(this, e.message ?: "Tether action failed", Toast.LENGTH_SHORT).show()
        }
    }

    private fun toggle() {
        if (pending != null || boundBinder == null) return
        feedback.touch(views.toggle, R.raw.fx_press, strong = true)
        error = null
        val running = boundBinder?.isRunning() == true
        userAction = if (running) Action.STOPPING else Action.STARTING
        if (running) {
            dispatch(Action.STOPPING) {
                startService(Intent(this, TetherService::class.java).setAction(TetherService.ACTION_STOP))
            }
            return
        }
        val usb = getSystemService(UsbManager::class.java)
        val accessory = usb.accessoryList?.firstOrNull()
        if (accessory != null && !usb.hasPermission(accessory)) {
            val flags = PendingIntentFlags()
            val pending = android.app.PendingIntent.getBroadcast(
                this,
                3,
                Intent(ACTION_USB_PERMISSION).setPackage(packageName),
                flags,
            )
            dispatch(Action.AWAITING_USB_PERMISSION) { usb.requestPermission(accessory, pending) }
            return
        }
        dispatch(Action.STARTING) { startTether(accessory) }
    }

    private fun startTether(accessory: UsbAccessory?) {
        val adb = views.adb_fallback.isChecked
        val intent = Intent(this, TetherService::class.java)
            .putExtra(TetherService.EXTRA_ADB, adb)
        if (accessory != null) intent.putExtra(UsbManager.EXTRA_ACCESSORY, accessory)
        checkNotNull(startForegroundService(intent)) { "Could not start tether" }
    }

    private fun PendingIntentFlags(): Int {
        return if (Build.VERSION.SDK_INT >= 31) {
            android.app.PendingIntent.FLAG_MUTABLE or android.app.PendingIntent.FLAG_UPDATE_CURRENT
        } else {
            android.app.PendingIntent.FLAG_UPDATE_CURRENT
        }
    }

    private fun isOplusDevice(): Boolean {
        val brand = "${Build.MANUFACTURER} ${Build.BRAND}".lowercase(Locale.US)
        return brand.contains("oppo") || brand.contains("oneplus") || brand.contains("realme")
    }

    private fun backgroundState(): Pair<Boolean, Boolean> {
        val pm = getSystemService(PowerManager::class.java)
        val am = getSystemService(ActivityManager::class.java)
        val ignoringDoze = pm.isIgnoringBatteryOptimizations(packageName)
        val restricted = if (Build.VERSION.SDK_INT >= 28) am.isBackgroundRestricted else false
        return ignoringDoze to restricted
    }

    private fun isBackgroundAllowed(): Boolean {
        val (ignoringDoze, restricted) = backgroundState()
        return ignoringDoze && !restricted
    }

    private fun syncBackgroundSwitch() {
        val (ignoringDoze, restricted) = backgroundState()
        val allowed = ignoringDoze && !restricted
        val bgSwitch = views.bg_switch
        val bgSub = views.bg_subtitle
        if (backgroundAllowed != allowed) {
            previousSnapshot = null
            if (motion && views.background_button.isLaidOut) {
                views.background_button.alpha = 0.5f
                views.background_button.animate().alpha(1f).setDuration(220).start()
            }
        }
        backgroundAllowed = allowed
        views.background_button.apply {
            setText(if (allowed) R.string.battery_disable else R.string.battery_shortcut)
            setTextColor(color(if (allowed) R.color.ink_secondary else R.color.update_ink))
            background = if (allowed) pill(color(R.color.surface), color(R.color.hairline), 14)
                else pill(color(R.color.update_fill), color(R.color.update_border), 14)
        }
        if (bgSwitch.isChecked != allowed) {
            updatingBgSwitch = true
            bgSwitch.isChecked = allowed
            updatingBgSwitch = false
        }
        bgSub.text = when {
            allowed -> "On · unrestricted in Android battery settings"
            restricted -> "Off · tap to enable Battery usage → Allow background activity"
            isOplusDevice() -> "Off · tap to open Battery usage → Allow background activity"
            else -> "Off · tap to allow unrestricted background running"
        }
    }

    private fun openBackgroundSettings(wantAllowed: Boolean) {
        feedback.touch(views.background_button, R.raw.fx_tap)
        val (ignoringDoze, restricted) = backgroundState()
        val openAppInfo: (String) -> Unit = { hint ->
            Toast.makeText(this, hint, Toast.LENGTH_LONG).show()
            val intent = Intent(
                Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:$packageName"),
            )
            try {
                startActivity(intent)
            } catch (_: Exception) {
                startActivity(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
            }
        }

        if (!wantAllowed) {
            openAppInfo("Open Battery usage to turn off Allow background activity")
            return
        }

        if (restricted || isOplusDevice()) {
            openAppInfo("Tap Battery usage → enable Allow background activity")
            return
        }

        if (!ignoringDoze) {
            openAppInfo("Open Battery usage → select Unrestricted")
        } else {
            openAppInfo("Open Battery usage to verify Unrestricted is selected")
        }
    }

    private fun render() {
        val snap = boundBinder?.snapshot() ?: TetherService.Snapshot()
        val debug = views.adb_fallback.isChecked
        val animate = motion
        val old = previousSnapshot
        if (old != null && previousAdb == debug && previousMotion == animate && pending == null) {
            // Session counters change on every poll. Avoid rebuilding the hero for hidden diagnostics.
            if (old == snap || (!views.debug_panel.isVisible && old.copy(delivery = snap.delivery) == snap)) return
            if (views.debug_panel.isVisible && old.copy(delivery = snap.delivery) == snap) {
                previousSnapshot = snap
                updateDiagnostics(snap.delivery)
                return
            }
        }
        if (previousMotion != animate) {
            appliedFace = Face.NONE
            if (!animate) stopMotion()
        }
        if (boundBinder == null || ((pending == Action.STARTING || pending == Action.AWAITING_USB_PERMISSION) && snap.running) ||
            (pending == Action.STOPPING && !snap.running)) clearAction()
        previousSnapshot = snap
        previousAdb = debug
        previousMotion = motion
        present(snap, debug, boundBinder != null)
    }

    private fun present(snap: TetherService.Snapshot, debug: Boolean, bound: Boolean) = with(views) {
        val face = faceOf(snap, debug)
        val connected = snap.macConnected && snap.running && pending == null
        val pct = snap.sentPct
        val health = color(when {
            pct < 60 -> R.color.drop
            pct < 90 -> R.color.caution
            else -> R.color.live
        })
        if (connected) error = null
        val fault = if (connected || pending != null) null else error ?: when {
            snap.detail.startsWith("Could not open") -> "Reconnect the cable, then start sharing again."
            snap.detail.startsWith("Accept the USB") -> "Allow USB access, then start sharing again."
            else -> null
        }
        // Only explicit local actions produce feedback. The Mac owns the link chime.
        if (bound && foreground && pending == null && userAction != null) {
            when {
                fault != null -> { feedback.touch(toggle, R.raw.fx_error); userAction = null }
                userAction == Action.STOPPING && !snap.running -> { feedback.play(R.raw.fx_stop); userAction = null }
                userAction == Action.STARTING && connected -> { feedback.touch(toggle, strong = true); userAction = null }
            }
        }
        val state = when (pending) {
            Action.STARTING -> "Starting…"
            Action.AWAITING_USB_PERMISSION -> "Allow USB access"
            Action.STOPPING -> "Stopping…"
            null -> when {
                fault != null -> "Error"
                connected && pct < 60 -> "Weak signal"
                face == Face.DEBUG -> "Debug cable mode"
                connected -> "Live · 5G"
                face == Face.SEARCHING -> "Finding 5G…"
                face == Face.READY -> "Ready for Mac"
                else -> "Disconnected"
            }
        }
        val tone = when {
            fault != null -> color(R.color.drop)
            connected -> health
            snap.running || pending != null -> color(R.color.caution)
            else -> color(R.color.ink_secondary)
        }
        if (status.text != state || lastTone != tone || appliedFace != face || breath != null && !motion) {
            breath?.cancel()
            breath = null
            lastTone = tone
            status.text = state
            status.setTextColor(color(R.color.ink_primary))
            val led = dot(tone,10)
            led.setStroke(dp(2), if (connected) (tone and 0xffffff) or 0x57000000 else tone)
            if (state == "Disconnected") led.setColor(Color.TRANSPARENT)
            status.setCompoundDrawablesRelative(led,null,null,null)
            if (motion) {
                status.alpha = 0.5f
                status.translationY = dp(4).toFloat()
                status.animate().alpha(1f).translationY(0f).setDuration(180).start()
                if ((connected || pending != null || snap.running) && !debug_panel.isVisible) breath = ValueAnimator.ofInt(255,145,255).apply {
                    duration = 2000
                    repeatCount = ValueAnimator.INFINITE
                    addUpdateListener { led.alpha = it.animatedValue as Int }
                    start()
                }
                if (fault != null) {
                    shake?.cancel()
                    shake = ObjectAnimator.ofFloat(idle, View.TRANSLATION_X, 0f, -dp(4).toFloat(), dp(4).toFloat(), -3f, 0f)
                        .setDuration(260).also { it.start() }
                }
            }
        }
        val entering = connected && !hero.isVisible
        if (appliedFace != Face.NONE && hero.isVisible != connected) transitionLayout()
        appliedFace = face
        idle.isVisible = !connected
        upper_gap.isVisible = !connected
        lower_gap.isVisible = !connected
        hero.isVisible = connected
        details.isVisible = connected
        meter_pct.isVisible = connected
        weak.isVisible = connected && pct < 60
        weak.setTextColor(health)
        weak.setText(R.string.connection_hint)
        headline.text = if (state == "Disconnected") "Plug in your Mac" else state
        detail.text = fault ?: when {
            pending == Action.AWAITING_USB_PERMISSION -> "Accept the prompt on your phone."
            pending == Action.STOPPING -> "Closing the connection to your Mac."
            pending == Action.STARTING -> "Keep the USB-C cable connected."
            face == Face.SEARCHING -> "Turn on mobile data and check your signal."
            face == Face.READY -> "Choose Start Tethering on your Mac."
            else -> "Connect a USB-C cable to share 5G directly."
        }
        if (connected) {
            val number = if (snap.sentMbps in 0.001..0.999) "%.1f" else "%.0f"
            val value = String.format(Locale.getDefault(), number, snap.sentMbps)
            meter_mbps.show(value, motion)
            if (entering && motion) {
                edge.scaleX = 0f
                edge.animate().scaleX(1f).setDuration(240).start()
            }
            meter_view.setReading(snap.sentMbps,pct,health)
            meter_pct.text = getString(R.string.delivery_percent, pct)
            meter_pct.background = pill(color(if (pct >= 90) R.color.live_tint else R.color.surface))
            meter_pct.setTextColor(if (pct >= 90) color(R.color.live_ink) else health)
            delivery.text = getString(R.string.delivery_window, pct)
            delivery.setCompoundDrawablesRelative(dot(health),null,null,null)
            streams.text = getString(R.string.active_streams, snap.flows)
            streams.setCompoundDrawablesRelative(dot(color(R.color.brand_blue)),null,null,null)
            rtt.text = getString(R.string.usb_latency, snap.usbRttMs?.let { String.format(Locale.getDefault(),"%.1f ms",it) } ?: "—")
            val mode = if (debug) "Debug cable mode" else "USB-C Direct"
            link_detail.text = mode + if (backgroundAllowed) " · Unrestricted" else " · Battery restricted"
            raw.text = snap.detail
        } else {
            meter_view.settle()
        }
        meter_view.running = connected && motion && !debug_panel.isVisible && snap.sentMbps > 0
        edge.running = meter_view.running && snap.sentMbps > 0
        rim.running = motion && pending != null
        toggle.isEnabled = bound && pending == null
        val primary = !snap.running
        if (!primary && fault != null) detail.setText(R.string.usb_reopen)
        toggle_text.text = when {
            pending != null -> state
            !primary -> getString(R.string.stop)
            fault != null -> getString(R.string.retry)
            else -> getString(R.string.start)
        }
        toggle_text.setTextColor(color(if (primary) R.color.cta_ink else R.color.ink_primary))
        if (primary && pending == null) {
            toggle_text.setCompoundDrawablesRelative(dot(color(R.color.brand_orange),12),null,null,null)
            toggle_text.append("  →")
        } else toggle_text.setCompoundDrawables(null,null,null,null)
        val fill = color(if (primary) R.color.cta_fill else R.color.canvas)
        toggle.background = pill(fill, if (fault != null) color(R.color.drop) else if (primary) fill else color(R.color.ink_secondary),14)
        adb_fallback.isEnabled = !snap.running && pending == null
        adb_fallback.alpha = if (adb_fallback.isEnabled) 1f else 0.55f
        adb_hint.isVisible = !adb_fallback.isEnabled
        engineer_detail.text = snap.detail + (if (debug) "\nADB · 127.0.0.1:8400" else "") +
            "\nMobile data · " + (if (snap.cellular) "Pinned" else "Waiting")
        if (debug_panel.isVisible) updateDiagnostics(snap.delivery)
        fitStatus()
    }

    private fun updateDiagnostics(reading: DeliveryMetrics) {
        views.metrics.text = with(reading) {
            getString(R.string.diagnostic_counts, cellRxBytes, usbEnqueuedBytes, usbWrittenBytes,
                usbEvictedBytes, udpTxEnqueued, udpRtQueuePeak, udpTxQueuePeak, udpRtWaitMaxMs, udpTxWaitMaxMs)
        }
    }

    private fun faceOf(snap: TetherService.Snapshot, adb: Boolean): Face {
        if (!snap.running) return Face.STANDBY
        if (snap.macConnected && adb) return Face.DEBUG
        if (snap.macConnected && snap.sentPct < 60) return Face.WEAK
        if (snap.macConnected) return Face.LINKED
        if (snap.cellular) return Face.READY
        return Face.SEARCHING
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    private enum class Face { NONE, STANDBY, SEARCHING, READY, LINKED, WEAK, DEBUG }

    companion object {
        private var launched = false
        private const val ACTION_USB_PERMISSION = "dev.spefi.tether.USB_PERMISSION"
    }
}
