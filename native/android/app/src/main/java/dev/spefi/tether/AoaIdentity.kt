package dev.spefi.tether

/**
 * AOA identity sent by spefi-tun. accessory_filter.xml must use the same
 * manufacturer, model, and version, or Android will not offer this app.
 */
object AoaIdentity {
    const val MANUFACTURER = "Spefi"
    const val MODEL = "Tether"
    const val DESCRIPTION = "USB tether"
    const val VERSION = "1"
    const val URI = "https://spefi.dev"
    const val SERIAL = "spefi-1"
}
