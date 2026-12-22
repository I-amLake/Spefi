package dev.spefi.tether

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

object AppUpdate {
    private const val FEED_URL = "https://spefi.pages.dev/downloads/version.json"
    private const val APK_URL = "https://spefi.pages.dev/downloads/Spefi.apk"
    private const val MAX_FEED_BYTES = 16 * 1024

    data class Offer(val url: String, val version: String = "")

    fun check(context: Context): Offer? {
        val connection = URL(FEED_URL).openConnection() as HttpURLConnection
        connection.connectTimeout = 8000
        connection.readTimeout = 8000
        connection.instanceFollowRedirects = false
        try {
            if (connection.responseCode != HttpURLConnection.HTTP_OK) {
                throw IOException("Unexpected update feed response: ${connection.responseCode}")
            }
            val json = connection.inputStream.use { input ->
                val bytes = ByteArray(MAX_FEED_BYTES + 1)
                var count = 0
                while (count < bytes.size) {
                    val read = input.read(bytes, count, bytes.size - count)
                    if (read < 0) break
                    count += read
                }
                if (count > MAX_FEED_BYTES) throw IOException("Update feed exceeds size limit")
                JSONObject(bytes.decodeToString(endIndex = count))
            }
            val android = json.getJSONObject("android")
            if (android.getLong("versionCode") <= currentCode(context)) return null
            val url = android.getString("downloadUrl")
            if (url != APK_URL) throw IOException("Unexpected Spefi download URL")
            return Offer(url, android.optString("version"))
        } finally {
            connection.disconnect()
        }
    }

    fun openDownload(context: Context, offer: Offer) {
        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(offer.url)))
    }

    private fun currentCode(context: Context): Long {
        val info = context.packageManager.getPackageInfo(context.packageName, 0)
        return if (Build.VERSION.SDK_INT >= 28) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
    }
}
