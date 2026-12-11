package dev.spefi.tether

import android.content.Context
import android.net.ConnectivityManager
import android.net.LinkProperties
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.telephony.TelephonyManager
import java.net.DatagramSocket
import java.net.Socket

data class CarrierNetworkInfo(
    val carrier: String,
    val dnsServers: List<String>,
)

/**
 * Pins relay sockets to the cellular network so phone Wi-Fi (if it is on)
 * cannot steal the 5G path. Also names the active carrier from the operator
 * identity, search domains, and known prefixes. Covers the US, UK, India, and
 * Japan first. These hints identify a likely carrier, not radio type.
 */
class CellularBinder(
    context: Context,
    private val onChanged: (Boolean) -> Unit,
) {
    private val appContext = context.applicationContext
    private val cm = appContext.getSystemService(ConnectivityManager::class.java)
    @Volatile var network: Network? = null
        private set
    @Volatile private var cachedInfo = CarrierNetworkInfo(carrier = "", dnsServers = emptyList())

    private val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            this@CellularBinder.network = network
            cm.bindProcessToNetwork(network)
            updateNetworkInfo(cm.getLinkProperties(network))
            onChanged(true)
        }

        override fun onLinkPropertiesChanged(network: Network, linkProperties: LinkProperties) {
            if (this@CellularBinder.network == network) {
                updateNetworkInfo(linkProperties)
            }
        }

        override fun onLost(network: Network) {
            if (this@CellularBinder.network == network) {
                this@CellularBinder.network = null
                cachedInfo = CarrierNetworkInfo(carrier = "", dnsServers = emptyList())
                cm.bindProcessToNetwork(null)
                onChanged(false)
            }
        }
    }

    private fun extractRawDns(props: LinkProperties?): List<String> {
        return props?.dnsServers
            ?.filterNot { it.isAnyLocalAddress || it.isLoopbackAddress || it.isMulticastAddress || it.isLinkLocalAddress }
            ?.mapNotNull { it.hostAddress?.substringBefore('%') }
            ?.distinct()
            ?: emptyList()
    }

    private fun extractLinkIps(props: LinkProperties?): List<String> {
        return props?.linkAddresses
            ?.mapNotNull { it.address?.hostAddress?.substringBefore('%') }
            ?.filter { it.isNotBlank() }
            ?: emptyList()
    }

    private fun detectCarrier(props: LinkProperties?, rawDns: List<String>): String {
        detectFromTelephony()?.let { return it }

        val domains = props?.domains?.lowercase().orEmpty()
        matchText(domains)?.let { return it }

        val allIps = rawDns + extractLinkIps(props)
        for (ip in allIps) {
            matchIp(ip.lowercase())?.let { return it }
        }
        return ""
    }

    /** Operator name and MCC+MNC. No extra permission; a blank result is fine. */
    private fun detectFromTelephony(): String? {
        val tm = appContext.getSystemService(TelephonyManager::class.java) ?: return null
        val code = sequenceOf(tm.networkOperator, tm.simOperator)
            .firstOrNull { !it.isNullOrBlank() && it.length >= 5 }
        val name = sequenceOf(tm.networkOperatorName, tm.simOperatorName)
            .firstOrNull { !it.isNullOrBlank() }
        matchMccMnc(code)?.let { return it }
        return name?.let { matchText(it.lowercase()) }
    }

    private fun matchMccMnc(code: String?): String? {
        if (code == null || code.length < 5) return null
        val mcc = code.substring(0, 3)
        val mnc = code.substring(3)
        return when (mcc) {
            "404", "405" -> when {
                hit(mnc, JIO_MNC) -> "Jio"
                hit(mnc, AIRTEL_MNC) -> "Airtel"
                hit(mnc, VI_MNC) -> "Vi"
                hit(mnc, BSNL_MNC) -> "BSNL"
                else -> null
            }
            "310", "311", "312", "313", "316" -> when {
                hit(mnc, VERIZON_MNC) -> "Verizon"
                hit(mnc, TMOBILE_MNC) -> "T-Mobile"
                hit(mnc, ATT_MNC) -> "AT&T"
                hit(mnc, USCC_MNC) -> "US Cellular"
                else -> null
            }
            "234", "235" -> when {
                hit(mnc, EE_MNC) -> "EE"
                hit(mnc, VODAFONE_UK_MNC) -> "Vodafone"
                hit(mnc, O2_MNC) -> "O2"
                hit(mnc, THREE_UK_MNC) -> "Three"
                else -> null
            }
            "440", "441" -> when {
                hit(mnc, DOCOMO_MNC) -> "Docomo"
                hit(mnc, AU_MNC) -> "au"
                hit(mnc, SOFTBANK_MNC) -> "SoftBank"
                hit(mnc, RAKUTEN_MNC) -> "Rakuten"
                else -> null
            }
            else -> null
        }
    }

    private fun hit(mnc: String, set: Set<String>): Boolean {
        if (mnc in set) return true
        val bare = mnc.trimStart('0').ifEmpty { "0" }
        return bare in set
    }

    private fun matchText(raw: String): String? {
        val n = raw.lowercase()
        if (n.isBlank()) return null
        if (n.contains("jio")) return "Jio"
        if (n.contains("airtel") || n.contains("bharti")) return "Airtel"
        if (n.contains("vodafone idea") || n.contains("vi india") || n.contains("myvi") || n == "vi") return "Vi"
        if (n.contains("bsnl") || n.contains("cellone")) return "BSNL"
        if (n.contains("verizon") || n.contains("vzw")) return "Verizon"
        if (n.contains("t-mobile") || n.contains("tmobile") || n.contains("t mobile")) return "T-Mobile"
        if (n.contains("at&t") || n.contains("at and t") || n == "att") return "AT&T"
        if (n.contains("us cellular") || n.contains("uscellular")) return "US Cellular"
        if (n.contains("google fi")) return "Google Fi"
        if (n == "ee" || n.contains("ee limited") || n.contains("everything everywhere")) return "EE"
        if (n.contains("giffgaff")) return "giffgaff"
        if (n.contains("virgin")) return "Virgin"
        if (n.contains("sky mobile")) return "Sky"
        if (n == "o2" || n.contains("o2 uk") || n.contains("telefonica")) return "O2"
        if (n.contains("three") || n.contains("3 uk") || n.contains("hutchison")) return "Three"
        if (n.contains("vodafone")) return "Vodafone"
        if (n.contains("docomo")) return "Docomo"
        if (n.contains("rakuten")) return "Rakuten"
        if (n.contains("softbank") || n.contains("soft bank") || n.contains("y!mobile") || n.contains("ymobile")) return "SoftBank"
        if (n == "au" || n.contains("kddi") || n.contains("au kddi")) return "au"
        return null
    }

    private fun matchIp(ip: String): String? {
        if (
            ip.startsWith("2405:200:") ||
            ip.startsWith("2405:201:") ||
            (ip.startsWith("2409:") && (ip.substringAfter(':').substringBefore(':').toIntOrNull(16) ?: -1) in 0x4000..0x43ff) ||
            ip.startsWith("49.45.") ||
            ip.startsWith("49.36.") ||
            ip.startsWith("49.37.")
        ) return "Jio"
        if (
            ip.startsWith("2401:4900:") ||
            ip.startsWith("202.56.215.") ||
            ip.startsWith("202.56.230.") ||
            ip.startsWith("122.160.") ||
            ip.startsWith("122.161.") ||
            ip.startsWith("122.162.") ||
            ip.startsWith("125.22.") ||
            (ip.startsWith("106.192.") && (ip.split('.').getOrNull(2)?.toIntOrNull() ?: -1) in 0..15)
        ) return "Airtel"
        if (ip.startsWith("2402:3a80:") || ip.startsWith("2402:8100:") || ip.startsWith("42.104.")) return "Vi"
        if (ip.startsWith("2600:100") || ip.startsWith("2600:101") || ip.startsWith("174.192.") || ip.startsWith("174.224.")) return "Verizon"
        if (ip.startsWith("2607:fb90") || ip.startsWith("2607:7700") || ip.startsWith("172.32.") || ip.startsWith("172.56.")) return "T-Mobile"
        if (ip.startsWith("2600:380") || ip.startsWith("2001:1890") || ip.startsWith("107.128.") || ip.startsWith("166.147.")) return "AT&T"
        if (ip.startsWith("2a00:23c") || ip.startsWith("2a00:238") || ip.startsWith("148.252.")) return "EE"
        if (ip.startsWith("2a00:18") || ip.startsWith("88.82.") || ip.startsWith("212.183.")) return "Vodafone"
        if (ip.startsWith("2a00:1e") || ip.startsWith("82.132.") || ip.startsWith("86.0.")) return "O2"
        if (ip.startsWith("2a04:4e40") || ip.startsWith("188.28.") || ip.startsWith("188.29.")) return "Three"
        if (ip.startsWith("2400:4000") || ip.startsWith("240a:61") || ip.startsWith("126.0.") || ip.startsWith("126.1.")) return "Docomo"
        if (ip.startsWith("2001:268:9000") || ip.startsWith("2400:2200") || ip.startsWith("106.128.") || ip.startsWith("106.132.")) return "SoftBank"
        if (ip.startsWith("2400:3500") || ip.startsWith("133.200.") || ip.startsWith("60.56.")) return "au"
        if (ip.startsWith("240b:10") || ip.startsWith("240b:11") || ip.startsWith("103.124.")) return "Rakuten"
        return null
    }

    private fun buildCarrierDns(carrier: String, rawDns: List<String>): List<String> {
        val v4 = rawDns.filter { !it.contains(':') }
        val v6 = rawDns.filter { it.contains(':') }

        // Prefer the live network resolvers. Google Public DNS is an ECS-capable fallback.
        val ordered = LinkedHashSet<String>()
        when (carrier) {
            in IPV6_FIRST -> {
                // Native IPv6 or 464XLAT. Keep the carrier resolvers, v6 first.
                ordered.addAll(v6)
                ordered.addAll(v4)
                ordered.add("2001:4860:4860::8888")
                ordered.add("8.8.8.8")
            }
            else -> {
                ordered.addAll(v4)
                ordered.addAll(v6)
                if (ordered.isEmpty()) {
                    ordered.add("8.8.8.8")
                    ordered.add("1.1.1.1")
                    ordered.add("2001:4860:4860::8888")
                } else {
                    ordered.add("8.8.8.8")
                    ordered.add("2001:4860:4860::8888")
                }
            }
        }
        return ordered.take(4)
    }

    private fun updateNetworkInfo(props: LinkProperties?) {
        val rawDns = extractRawDns(props)
        val carrier = detectCarrier(props, rawDns)
        val dns = buildCarrierDns(carrier, rawDns)
        cachedInfo = CarrierNetworkInfo(carrier, dns)
    }

    // NetworkCallback refreshes the snapshot without blocking the USB reader on every ping.
    fun carrierNetworkInfo(): CarrierNetworkInfo = cachedInfo

    fun start() {
        val request = NetworkRequest.Builder()
            .addTransportType(NetworkCapabilities.TRANSPORT_CELLULAR)
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()
        cm.requestNetwork(request, callback)
    }

    fun stop() {
        try {
            cm.unregisterNetworkCallback(callback)
        } catch (_: Exception) {
        }
        cm.bindProcessToNetwork(null)
        network = null
        cachedInfo = CarrierNetworkInfo(carrier = "", dnsServers = emptyList())
    }

    fun bind(socket: Socket) {
        network?.bindSocket(socket)
    }

    fun bind(socket: DatagramSocket) {
        network?.bindSocket(socket)
    }

    companion object {
        private val IPV6_FIRST = setOf("Jio", "Verizon", "T-Mobile", "Google Fi", "Docomo", "Rakuten")

        private val JIO_MNC = setOf("840", "854", "855", "856", "857", "858", "859", "860", "861", "862", "863", "864", "865", "866", "867", "868", "869", "870", "871", "872", "873", "874")
        private val AIRTEL_MNC = setOf("02", "03", "10", "16", "31", "40", "45", "49", "70", "90", "92", "93", "94", "95", "96", "97", "98")
        private val VI_MNC = setOf("01", "05", "11", "13", "15", "20", "27", "30", "43", "46", "60", "84", "86", "88", "66", "67", "750", "751", "752", "753", "754", "755", "756")
        private val BSNL_MNC = setOf("34", "38", "51", "53", "54", "55", "57", "58", "59", "62", "64", "66", "71", "72", "73", "74", "75", "76", "77", "80", "81")

        private val VERIZON_MNC = setOf("004", "005", "006", "010", "012", "013", "350", "480", "481", "482", "483", "484", "485", "486", "487", "488", "489", "590")
        private val TMOBILE_MNC = setOf("160", "200", "210", "220", "230", "240", "250", "260", "270", "310", "490", "660", "800")
        private val ATT_MNC = setOf("016", "030", "070", "080", "090", "150", "170", "280", "380", "410", "560", "680", "950")
        private val USCC_MNC = setOf("580", "730")

        private val EE_MNC = setOf("30", "31", "32", "33", "34")
        private val VODAFONE_UK_MNC = setOf("15")
        private val O2_MNC = setOf("02", "10", "11")
        private val THREE_UK_MNC = setOf("20")

        private val DOCOMO_MNC = setOf("10")
        private val AU_MNC = setOf("50", "51", "52", "53", "54")
        private val SOFTBANK_MNC = setOf("20", "21")
        private val RAKUTEN_MNC = setOf("11")
    }
}
