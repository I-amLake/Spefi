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
    private val handler = Handler(Looper.getMainLooper())
    private val tick = object : Runnable {
        override fun run() {
            render()
            handler.postDelayed(this, 400)
        }
    }

    private val connection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName?, binder: IBinder?) {
            boundBinder = binder as? TetherService.LocalBinder
            render()
        }

        override fun onServiceDisconnected(name: ComponentName?) {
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
            val accessory = TetherService.accessoryExtra(intent) ?: return
            if (granted) startTether(accessory)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.root)) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }
        val debugToggle = findViewById<TextView>(R.id.debug_toggle)
        val debugPanel = findViewById<View>(R.id.debug_panel)
        debugToggle.setOnClickListener {
            val opening = debugPanel.visibility != View.VISIBLE
            debugPanel.visibility = if (opening) View.VISIBLE else View.GONE
            debugToggle.text = getString(if (opening) R.string.debug_hide else R.string.debug)
        }
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
        }
        findViewById<MaterialButton>(R.id.toggle).setOnClickListener { toggle() }
        findViewById<MaterialButton>(R.id.update_button).setOnClickListener { installUpdate() }

        val bgSwitch = findViewById<MaterialSwitch>(R.id.bg_switch)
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
        findViewById<View>(R.id.bg_card).setOnClickListener {
            openBackgroundSettings(!isBackgroundAllowed())
        }
        syncBackgroundSwitch()
        runIntroOverlay(savedInstanceState == null)
    }

    private fun runIntroOverlay(animate: Boolean) {
        val overlay = findViewById<View>(R.id.intro_overlay) ?: return
        val content = findViewById<View>(R.id.intro_content)
        if (!animate || !ValueAnimator.areAnimatorsEnabled()) {
            overlay.visibility = View.GONE
            return
        }
        content?.alpha = 0f
        content?.scaleX = 0.94f
        content?.scaleY = 0.94f
        content?.animate()
            ?.alpha(1f)
            ?.scaleX(1f)
            ?.scaleY(1f)
            ?.setDuration(260)
            ?.setInterpolator(DecelerateInterpolator())
            ?.start()
        overlay.postDelayed({
            overlay.animate()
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
        if (hasFocus) syncBackgroundSwitch()
    }

    override fun onStart() {
        super.onStart()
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
        handler.removeCallbacks(tick)
        checkingUpdates = false
        handler.removeCallbacks(updateCheck)
        updateGlow?.cancel()
        updateGlow = null
        breath?.cancel()
        breath = null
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
        val button = findViewById<MaterialButton>(R.id.update_button)
        if (pendingUpdate == null) {
            updateGlow?.cancel()
            updateGlow = null
            button.visibility = View.GONE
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

    private fun toggle() {
        findViewById<View>(R.id.toggle).performHapticFeedback(
            if (Build.VERSION.SDK_INT >= 30) HapticFeedbackConstants.CONFIRM else HapticFeedbackConstants.CONTEXT_CLICK,
        )
        val running = boundBinder?.isRunning() == true
        if (running) {
            startService(Intent(this, TetherService::class.java).setAction(TetherService.ACTION_STOP))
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
            usb.requestPermission(accessory, pending)
            return
        }
        startTether(accessory)
    }

    private fun startTether(accessory: UsbAccessory?) {
        val adb = findViewById<CheckBox>(R.id.adb_fallback).isChecked
        val intent = Intent(this, TetherService::class.java)
            .putExtra(TetherService.EXTRA_ADB, adb)
        if (accessory != null) intent.putExtra(UsbManager.EXTRA_ACCESSORY, accessory)
        if (Build.VERSION.SDK_INT >= 26) startForegroundService(intent) else startService(intent)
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
        val bgSwitch = findViewById<MaterialSwitch>(R.id.bg_switch)
        val bgSub = findViewById<TextView>(R.id.bg_subtitle)
        val bgDot = findViewById<View>(R.id.bg_dot)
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

    private fun render() {
        syncBackgroundSwitch()
        val snap = boundBinder?.snapshot() ?: TetherService.Snapshot()
        val adb = findViewById<CheckBox>(R.id.adb_fallback)
        val adbHint = findViewById<TextView>(R.id.adb_hint)
        val face = faceOf(snap, adb.isChecked)
        val status = findViewById<TextView>(R.id.status)
        val detail = findViewById<TextView>(R.id.detail)
        val toggle = findViewById<MaterialButton>(R.id.toggle)
        val pipe = findViewById<TextView>(R.id.pipe_value)
        val cell = findViewById<TextView>(R.id.cell_value)
        val transfer = findViewById<TextView>(R.id.transfer_value)
        val wake = findViewById<TextView>(R.id.wake_badge)
        val mbps = findViewById<TextView>(R.id.meter_mbps)
        val pct = findViewById<TextView>(R.id.meter_pct)
        val meter = findViewById<DeliveryMeterView>(R.id.meter_view)
        val kicker = findViewById<TextView>(R.id.bay_kicker)
        val caption = findViewById<TextView>(R.id.bay_caption)
        val engineer = findViewById<TextView>(R.id.engineer_detail)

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
        mbps.text = if (snap.macConnected) String.format(Locale.US, "%.1f", snap.sentMbps) else "—"
        pct.text = if (snap.macConnected) "${snap.sentPct}%" else "—"
        pct.setTextColor(if (snap.macConnected) meterColor else SLATE)
        meter.setReading(if (snap.macConnected) snap.sentPct else 0, meterColor)

        toggle.text = if (snap.running) getString(R.string.stop) else getString(R.string.start)
        if (face != appliedFace) {
            appliedFace = face
            val accent = faceAccent(face)
            val standby = face == Face.STANDBY
            tint(findViewById(R.id.bay_rail), accent)
            tint(findViewById(R.id.status_led), accent)
            tint(findViewById(R.id.bay_led), accent)
            tint(toggle, if (standby) IVORY else BUTTON_LIVE)
            toggle.setTextColor(if (standby) INK else IVORY)
            toggle.strokeWidth = dp(1)
            toggle.strokeColor = ColorStateList.valueOf(if (standby) Color.parseColor("#D9D2C6") else Color.parseColor("#2A313C"))
            status.setTextColor(if (standby) SLATE else accent)
            kicker.setTextColor(IVORY)
        }
        setBreathing(snap.running)

        adb.isEnabled = !snap.running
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
        val leds = listOf(findViewById<View>(R.id.status_led), findViewById<View>(R.id.bay_led))
        if (on) {
            if (breath?.isRunning == true) return
            breath = ValueAnimator.ofFloat(0.4f, 1f).apply {
                duration = 1300
                repeatMode = ValueAnimator.REVERSE
                repeatCount = ValueAnimator.INFINITE
                interpolator = AccelerateDecelerateInterpolator()
                addUpdateListener { animator ->
                    val alpha = animator.animatedValue as Float
                    leds.forEach { it.alpha = alpha }
                }
                start()
            }
        } else if (breath != null) {
            breath?.cancel()
            breath = null
            leds.forEach { it.alpha = 1f }
        }
    }

    private fun tint(view: View, to: Int) {
        val current = (view.getTag(R.id.tint_anim) as? Int) ?: view.backgroundTintList?.defaultColor
        if (current == to && view.backgroundTintList?.defaultColor == to) return
        tinters.remove(view)?.cancel()
        if (current == null || current == to) {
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
