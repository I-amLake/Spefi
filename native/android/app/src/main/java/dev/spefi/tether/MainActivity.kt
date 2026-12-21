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
import android.content.res.ColorStateList
import android.graphics.Color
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
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup
import android.view.MotionEvent
import android.view.animation.OvershootInterpolator
import android.transition.AutoTransition
import android.transition.TransitionManager
import android.view.animation.AccelerateDecelerateInterpolator
import android.view.animation.DecelerateInterpolator
import android.widget.CheckBox
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import com.google.android.material.button.MaterialButton
import com.google.android.material.materialswitch.MaterialSwitch
import java.util.Locale

class MainActivity : AppCompatActivity() {
    private class Views(activity: MainActivity) {
        val bay_ring = activity.findViewById<View>(R.id.bay_ring)
        val root = activity.findViewById<ViewGroup>(R.id.root)
        val debug_toggle = activity.findViewById<TextView>(R.id.debug_toggle)
        val debug_panel = activity.findViewById<View>(R.id.debug_panel)
        val toggle = activity.findViewById<MaterialButton>(R.id.toggle)
        val update_button = activity.findViewById<MaterialButton>(R.id.update_button)
        val bg_switch = activity.findViewById<MaterialSwitch>(R.id.bg_switch)
        val bg_card = activity.findViewById<View>(R.id.bg_card)
        val intro_overlay = activity.findViewById<View>(R.id.intro_overlay)
        val intro_content = activity.findViewById<View>(R.id.intro_content)
        val adb_fallback = activity.findViewById<CheckBox>(R.id.adb_fallback)
        val bg_subtitle = activity.findViewById<TextView>(R.id.bg_subtitle)
        val bg_dot = activity.findViewById<View>(R.id.bg_dot)
        val adb_hint = activity.findViewById<TextView>(R.id.adb_hint)
        val status = activity.findViewById<TextView>(R.id.status)
        val detail = activity.findViewById<TextView>(R.id.detail)
        val pipe_value = activity.findViewById<TextView>(R.id.pipe_value)
        val cell_value = activity.findViewById<TextView>(R.id.cell_value)
        val transfer_value = activity.findViewById<TextView>(R.id.transfer_value)
        val wake_badge = activity.findViewById<TextView>(R.id.wake_badge)
        val meter_mbps = activity.findViewById<TextView>(R.id.meter_mbps)
        val meter_pct = activity.findViewById<TextView>(R.id.meter_pct)
        val meter_view = activity.findViewById<DeliveryMeterView>(R.id.meter_view)
        val bay_kicker = activity.findViewById<TextView>(R.id.bay_kicker)
        val bay_caption = activity.findViewById<TextView>(R.id.bay_caption)
        val engineer_detail = activity.findViewById<TextView>(R.id.engineer_detail)
        val bay_rail = activity.findViewById<View>(R.id.bay_rail)
        val status_led = activity.findViewById<View>(R.id.status_led)
        val bay_led = activity.findViewById<View>(R.id.bay_led)
    }

    private lateinit var views: Views
    private enum class Action { STARTING, STOPPING, AWAITING_USB_PERMISSION }
    private var pending: Action? = null
    private var previousSnapshot: TetherService.Snapshot? = null
    private var previousAdb = false
    private var previousMotion = true
    private val refresh = Runnable { render() }
    private val timeout = Runnable { clearAction(); render() }
    private var speedAnimation: ValueAnimator? = null
    private var speedTarget: Double? = null
    private var speedShown = 0f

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
    private var breath: ValueAnimator? = null
    private var updateGlow: ObjectAnimator? = null
    private var pendingUpdate: AppUpdate.Offer? = null
    private var updateCheckRunning = false
    private var checkingUpdates = false
    private var nextUpdateCheckAt = 0L
    private val updateCheck = Runnable { checkForUpdate() }
    private val tinters = HashMap<View, ValueAnimator>()

    private val permissionReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != ACTION_USB_PERMISSION) return
            val granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)
            val accessory = TetherService.accessoryExtra(intent)
            if (pending != Action.AWAITING_USB_PERMISSION) return
            if (granted && accessory != null) {
                dispatch(Action.STARTING) { startTether(accessory) }
            } else {
                clearAction()
                render()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        views = Views(this)
        for (button in pressTargets()) attachSpringPress(button)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        ViewCompat.setOnApplyWindowInsetsListener(views.root) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }
        val debugToggle = views.debug_toggle
        val debugPanel = views.debug_panel
        debugToggle.setOnClickListener {
            val opening = debugPanel.visibility != View.VISIBLE
            transitionLayout()
            debugPanel.visibility = if (opening) View.VISIBLE else View.GONE
            debugToggle.text = getString(if (opening) R.string.debug_hide else R.string.debug)
        }
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
        }
        views.toggle.setOnClickListener { toggle() }
        views.update_button.setOnClickListener { installUpdate() }

        val bgSwitch = views.bg_switch
        bgSwitch.thumbTintList = ColorStateList(
            arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),
            intArrayOf(Color.parseColor("#F3F0E8"), Color.parseColor("#8B93A3")),
        )
        bgSwitch.trackTintList = ColorStateList(
            arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf()),
            intArrayOf(Color.parseColor("#1E4A36"), Color.parseColor("#1A1F28")),
        )
        bgSwitch.trackDecorationTintList = ColorStateList.valueOf(Color.TRANSPARENT)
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
        runIntroOverlay(savedInstanceState == null)
    }

    private fun runIntroOverlay(animate: Boolean) {
        val overlay = views.intro_overlay
        val content = views.intro_content
        if (!animate || !ValueAnimator.areAnimatorsEnabled()) {
            overlay.visibility = View.GONE
            return
        }
        content.alpha = 0f
        content.scaleX = 0.94f
        content.scaleY = 0.94f
        content.animate()
            ?.alpha(1f)
            ?.scaleX(1f)
            ?.scaleY(1f)
            ?.setDuration(260)
            ?.setInterpolator(DecelerateInterpolator())
            ?.start()
        overlay.postDelayed({
            if (!ValueAnimator.areAnimatorsEnabled() || overlay.visibility != View.VISIBLE) {
                overlay.visibility = View.GONE
                return@postDelayed
            }
            overlay.animate()
                .scaleX(1.03f).scaleY(1.03f)
                .alpha(0f)
                .setDuration(280)
                .setInterpolator(DecelerateInterpolator())
                .withEndAction { overlay.visibility = View.GONE }
                .start()
        }, 580)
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
        views.meter_view.settle()
        speedAnimation?.cancel()
        speedTarget = null
        speedShown = 0f
        views.intro_overlay.animate().cancel()
        views.intro_content.animate().cancel()
        views.intro_overlay.visibility = View.GONE
        for (button in pressTargets()) {
            button.animate().cancel()
            button.scaleX = 1f
            button.scaleY = 1f
        }
        TransitionManager.endTransitions(views.root)
        views.update_button.alpha = 1f
        handler.removeCallbacks(tick)
        checkingUpdates = false
        handler.removeCallbacks(updateCheck)
        updateGlow?.cancel()
        updateGlow = null
        setBreathing(false)
        tinters.values.forEach { it.cancel() }
        tinters.clear()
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

    private fun renderUpdate() {
        val button = views.update_button
        if ((pendingUpdate != null) != (button.visibility == View.VISIBLE)) transitionLayout()
        if (pendingUpdate == null || !ValueAnimator.areAnimatorsEnabled()) {
            updateGlow?.cancel()
            updateGlow = null
            button.alpha = 1f
            button.visibility = if (pendingUpdate == null) View.GONE else View.VISIBLE
            return
        }
        button.visibility = View.VISIBLE
        if (updateGlow == null) {
            updateGlow = ObjectAnimator.ofFloat(button, View.ALPHA, 1f, 0.55f).apply {
                duration = 900
                repeatMode = ValueAnimator.REVERSE
                repeatCount = ValueAnimator.INFINITE
                start()
            }
        }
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
        if (views.root.isLaidOut && ValueAnimator.areAnimatorsEnabled()) {
            TransitionManager.beginDelayedTransition(views.root, AutoTransition().setDuration(200))
        }
    }

    private fun pressTargets() = listOf(views.toggle, views.update_button, views.bg_card, views.debug_toggle)

    // Observe only. The native view keeps click, keyboard and accessibility handling.
    @android.annotation.SuppressLint("ClickableViewAccessibility")
    private fun attachSpringPress(view: View, pressedScale: Float = 0.96f) {
        view.setOnTouchListener { target, event ->
            if (target.isEnabled && ValueAnimator.areAnimatorsEnabled()) {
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
            clearAction()
            render()
            Toast.makeText(this, e.message ?: "Tether action failed", Toast.LENGTH_SHORT).show()
        }
    }

    private fun toggle() {
        if (pending != null || boundBinder == null) return
        views.toggle.performHapticFeedback(
            if (Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.CONTEXT_CLICK,
        )
        val running = boundBinder?.isRunning() == true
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
        val bgDot = views.bg_dot
        if (bgSwitch.isChecked != allowed) {
            updatingBgSwitch = true
            bgSwitch.isChecked = allowed
            updatingBgSwitch = false
        }
        bgDot.backgroundTintList = ColorStateList.valueOf(if (allowed) EMERALD else COPPER)
        bgSub.text = when {
            allowed -> "On · unrestricted in Android battery settings"
            restricted -> "Off · tap to enable Battery usage → Allow background activity"
            isOplusDevice() -> "Off · tap to open Battery usage → Allow background activity"
            else -> "Off · tap to allow unrestricted background running"
        }
    }

    private fun openBackgroundSettings(wantAllowed: Boolean) {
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

    private fun showSpeed(value: Double?) {
        if (speedTarget == value && value != null && ValueAnimator.areAnimatorsEnabled()) return
        speedAnimation?.cancel()
        speedTarget = value
        if (value == null) {
            speedShown = 0f
            views.meter_mbps.text = "—"
            return
        }
        fun display(speed: Float) {
            speedShown = speed
            views.meter_mbps.text = String.format(Locale.US, "%.1f", speed)
        }
        if (!ValueAnimator.areAnimatorsEnabled()) return display(value.toFloat())
        speedAnimation = ValueAnimator.ofFloat(speedShown, value.toFloat()).apply {
            duration = 220
            addUpdateListener { display(it.animatedValue as Float) }
            start()
        }
    }

    private fun render() {
        val snap = boundBinder?.snapshot() ?: TetherService.Snapshot()
        val adb = views.adb_fallback
        val motion = ValueAnimator.areAnimatorsEnabled()
        if (previousSnapshot == snap && previousAdb == adb.isChecked &&
            previousMotion == motion && pending == null) return
        if (previousMotion && !motion) {
            tinters.values.forEach { it.cancel() }
            tinters.clear()
            appliedFace = Face.NONE
            renderUpdate()
        }
        previousSnapshot = snap
        previousAdb = adb.isChecked
        previousMotion = motion
        val adbHint = views.adb_hint
        val face = faceOf(snap, adb.isChecked)
        val status = views.status
        val detail = views.detail
        val toggle = views.toggle
        val pipe = views.pipe_value
        val cell = views.cell_value
        val transfer = views.transfer_value
        val wake = views.wake_badge
        val pct = views.meter_pct
        val meter = views.meter_view
        val kicker = views.bay_kicker
        val caption = views.bay_caption
        val engineer = views.engineer_detail

        val label = faceLabel(face)
        status.text = label
        kicker.text = label
        caption.text = faceCaption(face)
        detail.text = faceDetail(face, snap)
        engineer.text = snap.detail.ifBlank { "—" }

        cell.text = if (snap.cellular) "Pinned" else "Searching"
        cell.setTextColor(when {
            snap.cellular && snap.macConnected -> EMERALD
            snap.cellular -> COPPER
            else -> SLATE
        })
        pipe.text = when {
            snap.macConnected && adb.isChecked -> "Debug"
            snap.macConnected -> "Live"
            else -> "Waiting"
        }
        pipe.setTextColor(when {
            snap.macConnected && adb.isChecked -> SKY
            snap.macConnected -> EMERALD
            else -> SLATE
        })
        transfer.text = snap.flows.toString()
        transfer.setTextColor(if (snap.flows > 0) IVORY else SLATE)
        wake.text = if (snap.running) "Active" else "Off"
        wake.setTextColor(if (snap.running) EMERALD else SLATE)

        val meterColor = when {
            !snap.macConnected -> RAIL_IDLE
            snap.sentPct >= 90 -> EMERALD
            snap.sentPct >= 60 -> WARN
            else -> DROP
        }
        showSpeed(if (snap.macConnected) snap.sentMbps else null)
        pct.text = if (snap.macConnected) "${snap.sentPct}%" else "—"
        pct.setTextColor(if (snap.macConnected) meterColor else SLATE)
        meter.setReading(if (snap.macConnected) snap.sentPct else 0, meterColor)

        if (boundBinder == null || ((pending == Action.STARTING || pending == Action.AWAITING_USB_PERMISSION) && snap.running) ||
            (pending == Action.STOPPING && !snap.running)) clearAction()
        toggle.isEnabled = pending == null && boundBinder != null
        toggle.setText(when (pending) {
            Action.STARTING -> R.string.starting
            Action.STOPPING -> R.string.stopping
            Action.AWAITING_USB_PERMISSION -> R.string.waiting_permission
            null -> if (snap.running) R.string.stop else R.string.start
        })
        if (face != appliedFace) {
            appliedFace = face
            val accent = faceAccent(face)
            val standby = face == Face.STANDBY
            tint(views.bay_rail, accent)
            tint(views.status_led, accent)
            tint(views.bay_led, accent)
            tint(toggle, if (standby) IVORY else BUTTON_LIVE)
            toggle.setTextColor(if (standby) INK else IVORY)
            toggle.strokeWidth = dp(1)
            toggle.strokeColor = ColorStateList.valueOf(if (standby) Color.parseColor("#D9D2C6") else Color.parseColor("#2A313C"))
            status.setTextColor(if (standby) SLATE else accent)
            kicker.setTextColor(IVORY)
        }
        views.bay_ring.backgroundTintList = ColorStateList.valueOf(if (snap.macConnected) EMERALD else COPPER)
        setBreathing(snap.running)

        adb.isEnabled = !snap.running && pending == null
        adb.alpha = if (snap.running) 0.4f else 1.0f
        adbHint.visibility = if (snap.running) View.VISIBLE else View.GONE
    }

    private fun faceOf(snap: TetherService.Snapshot, adb: Boolean): Face {
        if (!snap.running) return Face.STANDBY
        if (snap.macConnected && adb) return Face.DEBUG
        if (snap.macConnected && snap.sentPct < 60) return Face.WEAK
        if (snap.macConnected) return Face.LINKED
        if (snap.cellular) return Face.READY
        return Face.SEARCHING
    }

    private fun faceLabel(face: Face): String = when (face) {
        Face.SEARCHING -> "Searching"
        Face.READY -> "5G ready"
        Face.LINKED -> "Linked"
        Face.WEAK -> "Weak link"
        Face.DEBUG -> "Debug"
        else -> "Standby"
    }

    private fun faceCaption(face: Face): String = when (face) {
        Face.SEARCHING -> "Tether is on. Still looking for the mobile network."
        Face.READY -> "5G is pinned. Waiting for your Mac."
        Face.LINKED -> "Your Mac is online through this phone."
        Face.WEAK -> "The Mac is connected, but delivery is low."
        Face.DEBUG -> "Debug cable. USB debugging is on."
        else -> "One cable. Wi-Fi on the Mac can stay off."
    }

    private fun faceDetail(face: Face, snap: TetherService.Snapshot): String = when (face) {
        Face.SEARCHING -> "The relay is awake and waiting for a cellular network."
        Face.READY -> "Leave the cable in. Connect from the Mac when you are ready."
        Face.LINKED -> if (snap.sentMbps < 0.05) {
            "No traffic in this 5-second window."
        } else {
            "Traffic from this phone is reaching the Mac."
        }
        Face.WEAK -> "Some of this phone's upload is not arriving at the Mac."
        Face.DEBUG -> "This path needs USB debugging. The normal cable does not."
        else -> "Start, plug in the cable, then allow the USB prompt."
    }

    private fun faceAccent(face: Face): Int = when (face) {
        Face.SEARCHING, Face.READY -> COPPER
        Face.LINKED -> EMERALD
        Face.WEAK -> DROP
        Face.DEBUG -> SKY
        else -> RAIL_IDLE
    }

    private fun setBreathing(on: Boolean) {
        val ring = views.bay_ring
        if (on && ValueAnimator.areAnimatorsEnabled()) {
            if (breath?.isRunning == true) return
            breath = ValueAnimator.ofFloat(0f, 1f).apply {
                duration = 1450
                repeatCount = ValueAnimator.INFINITE
                interpolator = AccelerateDecelerateInterpolator()
                addUpdateListener {
                    val f = it.animatedValue as Float
                    ring.scaleX = 0.45f + 0.55f * f
                    ring.scaleY = ring.scaleX
                    ring.alpha = 1f - f
                    views.status_led.alpha = 0.7f + 0.3f * kotlin.math.cos(f * 6.283185f)
                }
                start()
            }
        } else {
            breath?.cancel()
            breath = null
            ring.alpha = 0f
            views.status_led.alpha = 1f
        }
    }

    private fun tint(view: View, to: Int) {
        val current = (view.getTag(R.id.tint_anim) as? Int) ?: view.backgroundTintList?.defaultColor
        if (current == to && view.backgroundTintList?.defaultColor == to) return
        tinters.remove(view)?.cancel()
        if (!ValueAnimator.areAnimatorsEnabled() || current == null || current == to) {
            view.backgroundTintList = ColorStateList.valueOf(to)
            view.setTag(R.id.tint_anim, to)
            return
        }
        val anim = ValueAnimator.ofArgb(current, to).apply {
            duration = 280
            interpolator = DecelerateInterpolator()
            addUpdateListener {
                val color = it.animatedValue as Int
                view.setTag(R.id.tint_anim, color)
                view.backgroundTintList = ColorStateList.valueOf(color)
            }
            start()
        }
        tinters[view] = anim
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    private enum class Face { NONE, STANDBY, SEARCHING, READY, LINKED, WEAK, DEBUG }

    companion object {
        private const val ACTION_USB_PERMISSION = "dev.spefi.tether.USB_PERMISSION"
        private val IVORY = Color.parseColor("#F3F0E8")
        private val INK = Color.parseColor("#14120E")
        private val SLATE = Color.parseColor("#A8B0BC")
        private val COPPER = Color.parseColor("#C9843A")
        private val EMERALD = Color.parseColor("#2FBF7A")
        private val SKY = Color.parseColor("#6BA7C9")
        private val DROP = Color.parseColor("#D4534A")
        private val WARN = Color.parseColor("#E0A15A")
        private val RAIL_IDLE = Color.parseColor("#3A414C")
        private val BUTTON_LIVE = Color.parseColor("#171C24")
    }
}
