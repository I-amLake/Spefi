package dev.spefi.tether

import android.content.Context
import android.net.ConnectivityManager
import android.net.LinkProperties
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import java.net.DatagramSocket
import java.net.InetAddress
import java.net.Socket

data class CarrierNetworkInfo(
    val carrier: String,
    val dnsServers: List<String>,
)

/**
 * Pins relay sockets to the cellular network so phone Wi-Fi (if it is on)
 * cannot steal the 5G path. Also detects major global cellular carriers
 * (India, US, UK, Japan) purely from ConnectivityManager LinkProperties
 * (search domains and registered IP ranges). These hints estimate the carrier.
 */
class CellularBinder(
    context: Context,
    private val onChanged: (Boolean) -> Unit,
) {
    private val cm = context.applicationContext.getSystemService(ConnectivityManager::class.java)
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

    private fun extractLinkAddresses(props: LinkProperties?): List<InetAddress> {
        return props?.linkAddresses
            ?.mapNotNull { it.address }
            ?.filterNot { it.isAnyLocalAddress || it.isLoopbackAddress || it.isMulticastAddress || it.isLinkLocalAddress }
            ?: emptyList()
    }

    private fun extractDnsAddresses(props: LinkProperties?): List<InetAddress> {
        return props?.dnsServers
            ?.filterNot { it.isAnyLocalAddress || it.isLoopbackAddress || it.isMulticastAddress || it.isLinkLocalAddress }
            ?: emptyList()
    }

    private fun detectCarrier(props: LinkProperties?): String {
        val domains = props?.domains?.lowercase().orEmpty()
        matchText(domains)?.let { return it }

        val allAddrs = extractLinkAddresses(props) + extractDnsAddresses(props)
        for (addr in allAddrs) {
            matchIp(addr.address)?.let { return it }
        }
        return ""
    }

    private fun matchText(raw: String): String? {
        // Match complete labels so unrelated domains such as "coffee" cannot match EE.
        val labels = listOf(raw.trim()) + raw.split(DOMAIN_SEPARATORS)
        for (label in labels) {
            when (label) {
                "jio", "reliancejio", "jioconnect" -> return "Jio"
                "airtel", "bharti", "bhartiairtel" -> return "Airtel"
                "vodafone idea", "vodafoneidea", "vi india", "myvi", "vi" -> return "Vi"
                "bsnl", "cellone" -> return "BSNL"
                "verizon", "verizonwireless", "vzw", "vzwims" -> return "Verizon"
                "t-mobile", "tmobile", "t mobile", "t-mobileusa" -> return "T-Mobile"
                "at&t", "at and t", "att" -> return "AT&T"
                "us cellular", "uscellular" -> return "US Cellular"
                "google fi", "googlefi" -> return "Google Fi"
                "ee", "ee limited", "everything everywhere" -> return "EE"
                "giffgaff" -> return "giffgaff"
                "virgin", "virginmedia", "virginmobile" -> return "Virgin"
                "sky mobile", "skymobile" -> return "Sky"
                "o2", "o2 uk", "telefonica" -> return "O2"
                "three", "3 uk", "hutchison", "threeuk" -> return "Three"
                "vodafone" -> return "Vodafone"
                "docomo", "nttdocomo" -> return "Docomo"
                "rakuten" -> return "Rakuten"
                "softbank", "soft bank", "y!mobile", "ymobile" -> return "SoftBank"
                "kddi", "au kddi" -> return "au"
                "au" -> if (raw == "au" || raw == "au.com" || raw == "au.ne.jp") return "au"
            }
        }
        return null
    }

    private fun matchIp(addr: ByteArray): String? {
        for (rule in CIDR_RULES) {
            if (matchesCidr(addr, rule.prefix, rule.bits)) {
                return rule.carrier
            }
        }
        return null
    }

    private fun buildCarrierDns(carrier: String, rawDns: List<String>): List<String> {
        val googleV6 = "2001:4860:4860::8888"
        if (carrier.isEmpty()) {
            return rawDns.ifEmpty { listOf("8.8.8.8", "1.1.1.1", googleV6) }.take(4)
        }
        val (v6, v4) = rawDns.partition { ':' in it }
        val ordered = if (carrier in IPV6_FIRST) {
            v6 + v4 + listOf(googleV6, "8.8.8.8")
        } else {
            v4 + v6 + listOf("8.8.8.8", googleV6)
        }
        return ordered.distinct().take(4)
    }

    private fun updateNetworkInfo(props: LinkProperties?) {
        val rawDns = extractRawDns(props)
        val carrier = detectCarrier(props)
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

    private class CidrRule(val carrier: String, val prefix: ByteArray, val bits: Int)

    companion object {
        private val DOMAIN_SEPARATORS = Regex("[.,;\\s]+")
        private val IPV6_FIRST = setOf("Jio", "Verizon", "T-Mobile", "Google Fi", "Docomo", "Rakuten")

        private fun cidr(carrier: String, ip: String, bits: Int): CidrRule {
            return CidrRule(carrier, InetAddress.getByName(ip).address, bits)
        }

        private fun matchesCidr(addr: ByteArray, prefix: ByteArray, bits: Int): Boolean {
            if (addr.size != prefix.size || bits !in 0..addr.size * 8) return false
            val fullBytes = bits / 8
            for (i in 0 until fullBytes) {
                if (addr[i] != prefix[i]) return false
            }
            val rem = bits % 8
            if (rem > 0) {
                val mask = (0xFF shl (8 - rem)) and 0xFF
                if ((addr[fullBytes].toInt() and mask) != (prefix[fullBytes].toInt() and mask)) {
                    return false
                }
            }
            return true
        }

        // Verified carrier IPv6/IPv4 ranges across India, US, UK, and Japan.
        private val CIDR_RULES = listOf(
            // India — Jio
            cidr("Jio", "2405:200::", 31),
            cidr("Jio", "2409:4000::", 22),
            cidr("Jio", "49.36.0.0", 15),
            cidr("Jio", "49.45.0.0", 16),
            // India — Airtel
            cidr("Airtel", "2401:4900::", 32),
            cidr("Airtel", "202.56.215.0", 24),
            cidr("Airtel", "202.56.230.0", 24),
            cidr("Airtel", "122.160.0.0", 15),
            cidr("Airtel", "122.162.0.0", 16),
            cidr("Airtel", "125.22.0.0", 16),
            cidr("Airtel", "106.192.0.0", 20),
            // India — Vi
            cidr("Vi", "2402:3a80::", 32),
            cidr("Vi", "2402:8100::", 32),
            cidr("Vi", "42.104.0.0", 16),
            // US — Verizon
            cidr("Verizon", "2600:1000::", 28),
            cidr("Verizon", "2600:1010::", 29),
            cidr("Verizon", "174.192.0.0", 16),
            cidr("Verizon", "174.224.0.0", 16),
            // US — T-Mobile
            cidr("T-Mobile", "2607:fb90::", 32),
            cidr("T-Mobile", "2607:7700::", 32),
            cidr("T-Mobile", "172.56.0.0", 16),
            // US — AT&T
            cidr("AT&T", "2600:380::", 32),
            cidr("AT&T", "107.128.0.0", 16),
            // UK — EE, Vodafone, O2, Three
            cidr("EE", "31.94.0.0", 17),
            cidr("Vodafone", "148.252.128.0", 18),
            cidr("Vodafone", "212.183.128.0", 19),
            cidr("O2", "82.132.128.0", 17),
            cidr("Three", "188.28.0.0", 15),
            // Japan — Docomo, SoftBank, au, Rakuten
            cidr("Docomo", "240a:61::", 32),
            cidr("SoftBank", "2400:2200::", 32),
            cidr("au", "2001:268:9000::", 36),
            cidr("au", "106.128.0.0", 16),
            cidr("au", "106.132.0.0", 16),
            cidr("Rakuten", "240b:c010::", 32),
            cidr("Rakuten", "240b:c020::", 32),
        )
    }
}
