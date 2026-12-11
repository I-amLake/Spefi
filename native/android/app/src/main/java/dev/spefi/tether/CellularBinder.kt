package dev.spefi.tether

import android.content.Context
import android.net.ConnectivityManager
import android.net.LinkProperties
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import java.net.DatagramSocket
import java.net.Socket

data class CarrierNetworkInfo(
    val carrier: String,
    val dnsServers: List<String>,
)

/**
 * Pins relay sockets to the cellular network so phone Wi-Fi (if it is on)
 * cannot steal the 5G path. Also detects the active Indian cellular carrier
 * (Airtel, Jio, Vi) purely from ConnectivityManager LinkProperties (IP/DNS
 * prefixes and domains). These hints identify a likely carrier, not radio type.
 */
class CellularBinder(
    context: Context,
    private val onChanged: (Boolean) -> Unit,
) {
    private val cm = context.getSystemService(ConnectivityManager::class.java)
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
        val domains = props?.domains?.lowercase().orEmpty()
        if (domains.contains("jio")) return "Jio"
        if (domains.contains("airtel") || domains.contains("bharti")) return "Airtel"
        if (domains.contains("vodafone") || domains.contains("idea") || domains.contains("myvi")) return "Vi"

        // IP/DNS prefix matching for Indian 5G/4G cellular networks (Jio, Airtel, Vi).
        val allIps = rawDns + extractLinkIps(props)
        for (ip in allIps) {
            val l = ip.lowercase()
            if (
                l.startsWith("2405:200:") ||
                l.startsWith("2405:201:") ||
                (l.startsWith("2409:") && (l.substringAfter(':').substringBefore(':').toIntOrNull(16) ?: -1) in 0x4000..0x43ff) ||
                l.startsWith("49.45.") ||
                l.startsWith("49.36.") ||
                l.startsWith("49.37.")
            ) {
                return "Jio"
            }
            if (
                l.startsWith("2401:4900:") ||
                l.startsWith("202.56.215.") ||
                l.startsWith("202.56.230.") ||
                l.startsWith("122.160.") ||
                l.startsWith("122.161.") ||
                l.startsWith("122.162.") ||
                l.startsWith("125.22.") ||
                (l.startsWith("106.192.") && (l.split('.').getOrNull(2)?.toIntOrNull() ?: -1) in 0..15)
            ) {
                return "Airtel"
            }
            if (
                l.startsWith("2402:3a80:") ||
                l.startsWith("2402:8100:") ||
                l.startsWith("42.104.")
            ) {
                return "Vi"
            }
        }

        return ""
    }

    private fun buildCarrierDns(carrier: String, rawDns: List<String>): List<String> {
        val v4 = rawDns.filter { !it.contains(':') }
        val v6 = rawDns.filter { it.contains(':') }

        // Prefer the live network resolvers. Google Public DNS is an ECS-capable fallback.
        val ordered = LinkedHashSet<String>()
        when (carrier) {
            "Jio" -> {
                // Jio 5G is native IPv6 + 464XLAT; prioritize IPv6 carrier resolvers first.
                ordered.addAll(v6)
                ordered.addAll(v4)
                ordered.add("2001:4860:4860::8888")
                ordered.add("8.8.8.8")
            }
            "Airtel", "Vi" -> {
                // Airtel 5G / Vi 5G dual-stack; keep live carrier DNS first, then ECS-aware dual-stack.
                ordered.addAll(v4)
                ordered.addAll(v6)
                ordered.add("8.8.8.8")
                ordered.add("2001:4860:4860::8888")
            }
            else -> {
                ordered.addAll(rawDns)
                if (ordered.isEmpty()) {
                    ordered.add("8.8.8.8")
                    ordered.add("1.1.1.1")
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
}
