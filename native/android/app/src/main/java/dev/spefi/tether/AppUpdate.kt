package dev.spefi.tether

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

object AppUpdate {
    data class Offer(val notes: String, val url: String, val versionCode: Int)

    fun check(context: Context): Offer? {
        val current = currentCode(context)
        val connection = URL("https://spefi.pages.dev/downloads/version.json").openConnection() as HttpURLConnection
        connection.connectTimeout = 8000
        connection.readTimeout = 8000
        connection.inputStream.use { input ->
            val json = JSONObject(input.readBytes().decodeToString())
            val android = json.getJSONObject("android")
            val code = android.getInt("versionCode")
            if (code <= current) return null
            return Offer(
                notes = android.optString("notes"),
                url = android.getString("downloadUrl"),
                versionCode = code,
            )
        }
    }

    fun downloadAndInstall(context: Context, offer: Offer) {
        if (Build.VERSION.SDK_INT >= 26 && !context.packageManager.canRequestPackageInstalls()) {
            val settings = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}"))
            settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(settings)
            return
        }
        val connection = URL(offer.url).openConnection() as HttpURLConnection
        connection.connectTimeout = 15000
        connection.readTimeout = 60000
        val dir = File(context.cacheDir, "updates").apply { mkdirs() }
        val apk = File(dir, "Spefi.apk")
        connection.inputStream.use { input -> apk.outputStream().use { input.copyTo(it) } }
        val uri = FileProvider.getUriForFile(context, "dev.spefi.tether.files", apk)
        val install = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, "application/vnd.android.package-archive")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(install)
    }

    private fun currentCode(context: Context): Long {
        val info = context.packageManager.getPackageInfo(context.packageName, 0)
        return if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
    }
}
