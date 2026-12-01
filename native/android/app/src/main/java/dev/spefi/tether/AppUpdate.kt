package dev.spefi.tether

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import org.json.JSONObject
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
        val view = Intent(Intent.ACTION_VIEW, Uri.parse(offer.url))
        view.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(view)
    }

    private fun currentCode(context: Context): Long {
        val info = context.packageManager.getPackageInfo(context.packageName, 0)
        return if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
    }
}
