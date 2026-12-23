import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { playDrawerToggle, playSelectItem } from "@/lib/soundFx";

type Platform = "Website" | "macOS" | "Android";

type Release = {
  version: string;
  title: string;
  platforms: Platform[];
  concise: string[];
  detailed: string;
};

export const RELEASES: Release[] = [
  {
    version: "4.05",
    title: "More Time for USB Stalls, Faster Disconnect Cleanup",
    platforms: ["macOS"],
    concise: [
      "Spefi waits up to 5 seconds for a stalled USB write before reconnecting",
      "Disconnect starts restoring Mac routes and DNS while Spefi contacts the phone",
      "USB diagnostics now distinguish read failures from write failures",
    ],
    detailed:
      "A brief pause can now clear without restarting the tether if the phone stays connected. The initial handshake still uses a short timeout. If the phone disappears from USB, the existing six-second recovery window still applies. Android 4.03 remains compatible.",
  },
  {
    version: "4.04",
    title: "Faster Recovery After USB Power Interruptions",
    platforms: ["macOS"],
    concise: [
      "Keep your phone’s charging limit on while Spefi recovers from short USB interruptions",
      "The Mac holds routes and DNS for up to 6 seconds while it looks for the phone",
      "Disconnect still restores normal networking immediately",
    ],
    detailed:
      "Spefi gives brief USB writes more time to finish and checks for the phone every 175 ms during the first three seconds of recovery. When USB returns in time, Spefi reuses the Mac tunnel and resets interrupted TCP connections so apps can retry. Longer outages restore normal networking. Android 4.03 remains compatible.",
  },
  {
    version: "4.03",
    title: "Restart Without Reconnecting USB",
    platforms: ["macOS", "Android"],
    concise: [
      "Restart Tether refreshes a healthy session without resetting USB when both apps support it",
      "Android keeps delayed messages from old connections out of the new session",
      "The Mac checks for the phone on the same USB port during recovery",
    ],
    detailed:
      "Update both apps for in-place restarts. Spefi keeps the USB connection and Mac routes open while it clears old flows and waits for the phone to confirm a new session. Older phones and failed handshakes use full recovery. Disconnect still stops sharing. If the phone stays in accessory mode after disconnecting, tap Start sharing on Android or reconnect the cable.",
  },
  {
    version: "4.01",
    title: "Faster USB Handshakes & Android Launch Polish",
    platforms: ["macOS", "Android"],
    concise: [
      "The Mac retries the USB handshake every 350 ms while the phone opens the connection",
      "Android starts without the oversized logo flash and stops polling when the USB pipe opens",
      "The compact Update button sits above Sharing, with Background running just below it",
    ],
    detailed:
      "The Mac gives Android about 2.5 seconds to reply before requesting a USB reset. A stalled USB write still triggers fast recovery, and the eight-second reset cooldown remains in place. Android resumes polling when the pipe closes while sharing is active.",
  },
  {
    version: "4.0",
    title: "A New Look for USB Tethering",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "Watch speed and delivery on a live graph, then expand Details to check the USB round trip",
      "Both apps remember your theme and let you adjust sounds and motion. Android also offers haptic feedback",
      "Android keeps background settings within reach and puts available updates above the sharing button",
    ],
    detailed:
      "USB RTT measures the trip between your Mac and phone. Internet response times can differ. Android Settings now shows queue activity for troubleshooting. The relay keeps TCP and UDP flows separate even when they share the same addresses and ports. The website also handles repeated runs of the USB handshake demo more smoothly.",
  },
  {
    version: "3.84",
    title: "Responsive Controls & Clearer USB Status",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "The Mac shows a live icon only after the phone links and ignores status from older sessions",
      "Android shows when it’s starting, stopping or waiting for USB permission",
      "Both apps add smoother controls and meter transitions that respect reduced motion",
    ],
    detailed:
      "Update both apps to see which direction dropped UDP packets in the Mac diagnostics. Idle DNS flows now close after 10 seconds. Other UDP flows keep their two-minute timeout. The Mac also avoids copying packet data into temporary checksum buffers.",
  },
  {
    version: "3.83",
    title: "USB Reconnection & Clearer Status",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "The Mac spaces out USB resets so Android has time to respond",
      "Android keeps the relay ready after an unexpected USB interruption",
      "The menu bar shows when to keep Wi-Fi on while Spefi reconnects",
    ],
    detailed:
      "Update both apps for the full reconnect changes. The Mac now distinguishes a missing phone from a failed USB handshake. Android ignores late messages from an old connection. Disconnect Tether still stops the relay when the phone receives the command.",
  },
  {
    version: "3.82",
    title: "Gaming Fixes & Tether Stability",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "The Mac sends queued upload data before closing each TCP connection",
      "Android gives small, low-rate UDP flows priority during downloads",
      "Tether diagnostics report measured USB round trips and show when timing data is unavailable",
    ],
    detailed:
      "Update both apps for phone-side queue and USB timings. The Mac records the session in /tmp/spefi-telemetry.jsonl so you can compare tether delays with in-game stutter.",
  },
  {
    version: "3.08",
    title: "Low-Latency Gaming & Live Telemetry",
    platforms: ["macOS", "Website"],
    concise: [
      "Async Mac-to-phone priority USB writer with zero-delay 16 KB batching keeps game UDP ahead of background TCP",
      "Zero-alloc utun buffers, O(1) USB frame parsing, and rolling /tmp/spefi-telemetry.jsonl latency logging",
    ],
    detailed:
      "Decouples Mac utun reads from blocking USB bulk writes with a 3-lane priority writer (control, real-time UDP, bulk), drains all buffered USB frames per read with an O(1) cursor, reuses utun scratch buffers, and logs 1-second USB RTT, UDP jitter, and throughput snapshots to /tmp/spefi-telemetry.jsonl.",
  },
  {
    version: "3.07",
    title: "Faster Restarts & Network Recovery",
    platforms: ["macOS", "Website"],
    concise: [
      "Repeated USB tether restarts recover faster when the phone takes time to reconnect",
      "Wi-Fi and other networks can resume more reliably after Spefi disconnects",
    ],
    detailed:
      "Spefi retries a stalled USB handshake sooner after a restart. On disconnect it closes the tunnel and lets macOS restore network routes and DNS, with a fallback for settings that remain stale.",
  },
  {
    version: "3.06",
    title: "Wi-Fi Recovery After Disconnect",
    platforms: ["macOS", "Website"],
    concise: [
      "Spefi clears its stale network settings when you disconnect so Wi-Fi or Ethernet can take over",
      "Fixed a route sweep mismatch that left 128.0/1 and stale carrier DNS behind after teardown",
    ],
    detailed:
      "Routes.swift now disarms async carrier DNS updates at the start of restore(), deletes 128.0/1 alongside 0/1, brings the utun interface down and deletes its 10.66.66.1 / fd66:66::1 addresses, repairs stale IPv4 and IPv6 primary entries using the active default route for each family, and replaces or removes stale Spefi DNS before flushing mDNSResponder. main.swift also closes the utun file descriptor during gracefulStop.",
  },
  {
    version: "3.05",
    title: "Carrier Labels & DNS Fixes",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "The Mac menu bar shows recognized carriers across the US, UK, India, and Japan",
      "Android uses network addresses and search domains to identify the carrier without reading SIM details",
      "Carrier DNS follows the phone’s live settings even when the carrier is unknown",
    ],
    detailed:
      "Spefi checks network addresses against registered carrier ranges and clears stale labels when the network changes. Shared networks can make identification uncertain. This release also corrects the Google IPv6 address shown in Mac settings.",
  },
  {
    version: "3.01",
    title: "Carrier Detection Goes Global",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "Carrier mode names major networks in the US, UK, India, and Japan, not only Airtel, Jio, and Vi",
      "IPv6-first DNS stays on for Jio, Verizon, T-Mobile, Docomo, and Rakuten",
    ],
    detailed:
      "The phone reads the operator name and MCC+MNC first, then search domains, then known prefixes. Recognized names include Verizon, T-Mobile, AT&T, US Cellular, Google Fi, EE, Vodafone, O2, Three, Docomo, au, SoftBank, Rakuten, plus the Indian networks. Carrier DNS still prefers the live resolvers and only reorders for IPv6-first networks.",
  },
  {
    version: "3.0",
    title: "Streaming, Carrier DNS & Dual Stack",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "Stream over IPv4 and IPv6, with optional Force TCP fallback for QUIC on UDP port 443",
      "Carrier mode automatically adjusts DNS for Airtel 5G, Jio 5G, and Vi 5G when Spefi recognizes the network",
      "Android gives DNS, DRM license requests, and manifests a chance to load during 4K downloads",
      "Spefi has a new launch intro on all three platforms, plus new Android phone and MacBook illustrations and Safari fixes on the website",
    ],
    detailed:
      "The Mac tunnel uses a 1,400-byte MTU, caps TCP MSS at 1,348 bytes for IPv4 and 1,328 for IPv6, and sends path MTU feedback for oversized UDP packets. Choose Carrier, 1.1.1.1, or 8.8.8.8 before connecting. Android uses network addresses and search domains to recognize the carrier. It prioritizes short bursts and uses deficit round-robin scheduling to share bandwidth among longer transfers.",
  },
  {
    version: "2.89",
    title: "Responsive Tethering & Steady Scrolling",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "Slow uploads leave other connections and the Disconnect button responsive",
      "Android retries update checks and shows Linked after the Mac handshake",
      "Path stays visible as its animation loads, and scrolling keeps its usual speed",
    ],
    detailed:
      "With both apps updated, the Mac adjusts each upload window as the phone writes to its cellular socket. Android also fixes notification permission, the Android 8.0 theme, and wake lock cleanup. The website reserves space for Path before the animation loads and uses the browser’s native wheel and trackpad scrolling.",
  },
  {
    version: "2.88",
    title: "Photo Uploads Keep the Link",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "ChatGPT, Grok, and other Mac apps can attach a photo without the tether closing the connection",
      "The phone waits for the cellular uplink instead of resetting once a few hundred packets queue up",
    ],
    detailed:
      "Image uploads are the first thing that outruns the cellular socket. The phone was keeping 256 chunks and then resetting the flow, which desktop apps show as no internet, while ordinary browsing never filled that queue. The relay now holds up to 4 MB and blocks until the uplink drains, and the Mac only has 256 KB of upload in flight so the push-back arrives before the connection dies. UDP replies up to 64 KB are no longer truncated.",
  },
  {
    version: "2.87",
    title: "Wi-Fi Returns Immediately",
    platforms: ["macOS", "Website"],
    concise: [
      "Disconnect Tether drops the /1 routes and DNS primary in the same moment, so Wi-Fi passes traffic without a wait",
      "Path, Sandbox, and Source no longer leave scroll running too fast after a refresh",
    ],
    detailed:
      "Route teardown now deletes any utun /1 or IPv6 prefix still in the table, clears the Spefi OverridePrimary service, and writes the live Wi-Fi or Ethernet service back into State:/Network/Global/IPv4 and DNS before flushing mDNSResponder. If Wi-Fi is still off, the dead utun primary is removed so turning Wi-Fi on wins immediately. On the site, those three nav links scroll through Lenis only. A hash reload snaps to the section after the pin spacers exist instead of lerping across the whole page.",
  },
  {
    version: "2.86",
    title: "Disconnect Reaches the Phone",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "Disconnect Tether writes the USB stop frame before the Mac closes the pipe, so Android leaves Linked",
      "The update log version list scrolls with a trackpad instead of moving the page",
    ],
    detailed:
      "gracefulStop now owns teardown. It pauses new packets, sends opcode 13, and waits for opcode 14 while the main loop is parked, so requestStop cannot AbortPipe first. An accessory EOF stops the Android relay instead of leaving it Linked. The update log list is a fixed scrollport that Lenis will not steal.",
  },
  {
    version: "2.85",
    title: "Menu Bar Panel Resizing",
    platforms: ["macOS"],
    concise: [
      "The panel opens directly below the Spefi icon with rounded corners",
      "Settings & fallback and the password prompt expand downward, keeping Quit in view without scrolling",
    ],
    detailed:
      "The panel measures its full content each time the layout changes. Its top edge stays six points below the menu bar button as the bottom edge moves to fit the controls. Near the edge of a display, the panel shifts sideways to stay on screen.",
  },
  {
    version: "2.8",
    title: "Two-Way Disconnect & In-App Updates",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "Disconnect Tether now stops the Android relay instead of leaving it on Linked",
      "macOS and Android show a glowing Update button when a newer build is published",
    ],
    detailed:
      "The Mac helper was closing the USB pipe inside requestStop before opcode 13 (DISCONNECT) was written, so the phone never saw it and stayed Linked. Disconnect now sends SIGTERM via spefi-tun --stop, writes opcode 13 first, waits up to 150 ms for opcode 14, then closes USB without a bus reset. An EOF on the accessory pipe also clears Linked. Both apps check downloads/version.json and offer a one-click update.",
  },
  {
    version: "2.6",
    title: "Mobile Browser Optimization & Touch Polish",
    platforms: ["Website"],
    concise: [
      "Fixed cut-off text, clipped layouts, and missing scroll-revealed sections on phone browsers for / and /github",
      "Mobile navbar keeps the mark, Download, and Glass Light Toggle visible, and the rest moves into a menu",
    ],
    detailed:
      "Phone widths skip Lenis and the pinned 100dvh chapters, so beats and metrics render in normal flow instead of staying at opacity 0. Root overflow is clipped, long manifest values wrap, and headlines use clamp(). The navbar keeps Spefi, Download, and the glass toggle on one row. Code tables scroll inside their cards. The glass toggle already uses touch-action: none, and AudioContext also resumes on touchstart.",
  },
  {
    version: "2.5",
    title: "Menu Bar Popover Scroll & Pinned Quit",
    platforms: ["macOS"],
    concise: [
      "Header and Quit stay visible when Settings or the password locker expand",
      "The middle of the menu bar panel scrolls instead of clipping",
    ],
    detailed:
      "Restructured the menu bar popover into a pinned Spefi / IDLE header, a vertical ScrollView for telemetry, connect, restart, the password locker, and Settings & fallback, and a pinned Quit footer. The body height tracks its content and caps to the visible screen so nothing is cut off with no way to scroll.",
  },
  {
    version: "2.4",
    title: "Synchronized Remote Disconnect & Hands-Free Auto-Wake",
    platforms: ["macOS", "Android", "Website"],
    concise: [
      "Disconnect Tether on the Mac also stops the Android relay and clears its notification, in the background",
      "Connect USB Tether with the cable still in wakes Android hands-free in about 2–3 seconds",
      "Connection Manifest and Update Log are now v2.4",
    ],
    detailed:
      "Opcode 13 (DISCONNECT) and opcode 14 (DISCONNECT_ACK) were added on both sides. macOS Disconnect sends opcode 13 on the AOA pipe with a 250 ms write bound, waits up to 80 ms for the ack, then closes USB without USBDeviceReEnumerate and tears down utun and scutil routes. sudo -n …/dev.spefi.tether.tun --stop delivers SIGTERM to that same path. Android closes relay sockets, drops the wake lock, and stopForeground + stopSelf without starting MainActivity. The next Connect gives the first HELLO 1.4 seconds; if the stopped phone does not answer, macOS calls spefi_aoa_reset once so USB_ACCESSORY_ATTACHED hits UsbAccessoryTrampolineActivity and TetherService starts in the background.",
  },
  {
    version: "2.2",
    title: "Interactive Update Log & Tactile Sound FX",
    platforms: ["Website"],
    concise: [
      "Added expandable versioned Update Log under Connection Manifest",
      "Subtle hardware-inspired sound effects on every interactive control",
    ],
    detailed:
      "Built a dynamically resizing Update Log with Website / macOS / Android badges and concise + full technical views. Synced Connection Manifest to v2.2. Added a zero-dependency Web Audio synthesizer with distinct signatures for buttons, switches, drawers, and the Glass Light Toggle.",
  },
  {
    version: "2.1",
    title: "Silent Charging-Resume Fix & Live Manifest URL",
    platforms: ["Android", "Website"],
    concise: [
      "Stopped Spefi from popping to foreground when charging resumes",
      "Updated Connection Manifest URL to spefi.pages.dev",
    ],
    detailed:
      "Moved USB_ACCESSORY_ATTACHED off MainActivity onto a task-isolated invisible UsbAccessoryTrampolineActivity (singleInstance, empty taskAffinity, excludeFromRecents, noHistory, translucent zero-animation theme). It forwards the intent silently to TetherService, which now ignores duplicate attaches on a healthy pipe.",
  },
  {
    version: "2.0",
    title: "Glass Light Toggle & Warm Low-Glare Light Mode",
    platforms: ["Website"],
    concise: [
      "Draggable Glass Light Toggle in the top-right navbar",
      "Warm stone/paper Light Mode across / and /github",
    ],
    detailed:
      "Edge-lit translucent glass pill with orbiting rim refraction, real pointer drag physics, and pixel-grid moon-to-sun morph. Zero-glare #F2EFE9 / #FAF8F4 light palette with flicker-free localStorage persistence.",
  },
  {
    version: "1.9",
    title: "Consumer Website Overhaul & /github Deep-Dive",
    platforms: ["Website"],
    concise: [
      "Singular Download picker serving real .apk and .dmg",
      "Moved deep architecture docs to /github",
    ],
    detailed:
      "Wired public/downloads/Spefi.apk and Spefi.dmg into the top-right Download dropdown. Tightened consumer copy, removed clutter, and built the dedicated technical companion route.",
  },
  {
    version: "1.8",
    title: "Release-Signed APK & Compressed DMG Installers",
    platforms: ["Android", "macOS"],
    concise: [
      "Production-ready Spefi.apk and drag-to-Applications Spefi.dmg",
    ],
    detailed:
      "Worked around AGP 9.6 lintVitalAnalyzeRelease crash. Built a zipaligned, dedicated-keystore signed release APK and a compressed UDZO Spefi.dmg.",
  },
  {
    version: "1.7",
    title: "Android UI Contrast & Icon Overhaul",
    platforms: ["Android"],
    concise: [
      "Fixed ivory-on-ivory button contrast",
      "Thicker type, larger header logo, 1.45x launcher icon",
    ],
    detailed:
      "Active Start/Stop button now uses #171C24 dark fill with ivory text. Enlarged in-app header logo (46dp box / 34dp mark) and scaled launcher foreground and monochrome icons by 1.45x.",
  },
  {
    version: "1.6",
    title: "Sub-2s Auto-Recovery & USB Timeout Resilience",
    platforms: ["macOS"],
    concise: [
      "Silent recovery from pipe stall and transaction timeout",
      "Reconnect dropped from ~13s to ~2s",
    ],
    detailed:
      "Patched aoa.c so kIOUSBPipeStalled and kIOUSBTransactionTimeout recover via ClearPipeStallBothEnds. main.swift now triggers immediate USB re-enumeration on linkDead instead of retrying hello() on a dead pipe.",
  },
  {
    version: "1.5",
    title: "One-Click Restart Tether",
    platforms: ["macOS"],
    concise: [
      "Restart Tether button in the menu bar refreshes the USB link without unplugging",
    ],
    detailed:
      "Wired spefi_aoa_reset() / USBDeviceReEnumerate into spefi-tun and the menu bar popover so a stuck accessory pipe can be renegotiated in one click.",
  },
  {
    version: "1.4",
    title: "2 MB Tunnel Buffers & Per-Flow Stall Eviction",
    platforms: ["macOS"],
    concise: [
      "Eliminated tunnel-wide freezes under heavy 5G loads",
    ],
    detailed:
      "Enlarged utun socket buffers to 2 MB with ENOBUFS/EAGAIN retries. Removed the global buffersTooFull() deadlock in NatEngine.swift. Added per-flow stall eviction (15s / 2 MB) so one stuck socket cannot freeze the link.",
  },
  {
    version: "1.3",
    title: "12 KB USB Framing & Cellular Socket Pinning",
    platforms: ["Android"],
    concise: [
      "Fixed drop: linkDead under 20–88 concurrent flows",
    ],
    detailed:
      "32 KB TCP reads were overflowing Android/ColorOS’s 16 KB f_accessory bulk ceiling. Capped reads to 12 KB framed chunks, pinned sockets to TRANSPORT_CELLULAR, and reset stale sockets on a fresh HELLO.",
  },
  {
    version: "1.2",
    title: "Zero-Prompt Built-In Password Locker",
    platforms: ["macOS"],
    concise: [
      "Replaced Login Keychain double-prompts with an inline locker",
    ],
    detailed:
      "Removed Keychain storage that triggered two padlock prompts on ad-hoc signed rebuilds. One-time sudo -S installs spefi-tun into /Library/PrivilegedHelperTools with a visudo-validated /etc/sudoers.d/spefi rule. This session tags kern.boottime; Forever persists until Forget.",
  },
  {
    version: "1.1",
    title: "True Wi-Fi Off Safe System Routing",
    platforms: ["macOS"],
    concise: [
      "Promoted utun to macOS primary route so apps stay online with Wi-Fi off",
    ],
    detailed:
      "Routes.swift installs the two /1 routes and sets scutil OverridePrimary for IPv4 and DNS. Native apps treat the USB tether as a first-class interface. Routes and DNS are torn down cleanly on disconnect.",
  },
  {
    version: "1.0",
    title: "Initial AOA 2.0 Tethering Core",
    platforms: ["Android", "macOS", "Website"],
    concise: [
      "First end-to-end Android-to-macOS USB-C tether over AOA 2.0 with zero ADB or Developer Options",
    ],
    detailed:
      "Built TetherService + RelayServer.kt on Android, aoa.c (IOKit bulk) + NatEngine + spefi-tun on macOS, and the initial dark hardware-instrument showcase site. Phone re-enumerates as 18d1:2d00; only bulk interface 0 is claimed.",
  },
];

const badge: Record<Platform, { color: string; background: string }> = {
  Android: { color: "var(--copper)", background: "color-mix(in srgb, var(--copper) 16%, transparent)" },
  macOS: { color: "var(--sapphire)", background: "color-mix(in srgb, var(--sapphire) 16%, transparent)" },
  Website: { color: "var(--live)", background: "color-mix(in srgb, var(--live) 16%, transparent)" },
};

function Badges({ platforms }: { platforms: Platform[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {platforms.map((platform) => (
        <span
          key={platform}
          className="rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none"
          style={badge[platform]}
        >
          {platform}
        </span>
      ))}
    </span>
  );
}

export function UpdateLog() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Release | null>(RELEASES[0]);

  function toggle() {
    const next = !open;
    setOpen(next);
    playDrawerToggle(next);
  }

  function pick(release: Release) {
    setSelected(release);
    playSelectItem();
  }

  return (
    <div className="mt-4 rounded-card border bg-panel" style={{ borderColor: "var(--border-subtle)" }}>
      <button
        type="button"
        onClick={toggle}
        className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <p className="stamp">Update Log</p>
          <span className="rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-wider text-dim" style={{ borderColor: "var(--border-default)" }}>
            v{selected?.version ?? RELEASES[0].version}{selected?.version === RELEASES[0].version ? " · Latest" : ""}
          </span>
        </div>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ type: "spring", stiffness: 400, damping: 28 }} className="text-dim">
          ▾
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="overflow-hidden border-t"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 p-3 sm:p-2 sm:grid-cols-[minmax(0,11.5rem)_minmax(0,1fr)] sm:gap-1">
              <div
                data-lenis-prevent
                data-lenis-prevent-wheel
                className="flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain pb-2 sm:h-64 sm:flex-col sm:gap-0.5 sm:overflow-y-auto sm:overscroll-contain sm:pb-0 sm:pr-1"
              >
                {RELEASES.map((release) => (
                  <button
                    key={release.version}
                    type="button"
                    onClick={() => pick(release)}
                    aria-pressed={selected?.version === release.version}
                    className={`flex min-h-11 shrink-0 flex-col justify-center gap-1 rounded-full border border-[var(--border-subtle)] px-3 py-1.5 text-left text-xs transition-colors sm:min-h-0 sm:rounded-inner sm:border-0 sm:px-2 ${
                      selected?.version === release.version ? "bg-ink text-void sm:bg-well sm:text-ink" : "text-steel hover:bg-well/60"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="font-mono">v{release.version}</span>
                      <span className="ml-1.5 hidden break-words text-dim sm:inline">{release.title}</span>
                    </span>
                    <span className="hidden sm:block"><Badges platforms={release.platforms} /></span>
                  </button>
                ))}
              </div>

              {selected && (
                <div
                  data-lenis-prevent
                  data-lenis-prevent-wheel
                  className="min-w-0 sm:max-h-64 sm:overflow-y-auto sm:overscroll-contain sm:border-l sm:pl-3"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <Badges platforms={selected.platforms} />
                  <h3 className="mt-2 break-words font-display text-base text-ink">{selected.title}</h3>
                  <ul className="mt-2 space-y-1 text-sm text-steel">
                    {selected.concise.map((line) => (
                      <li key={line} className="flex gap-2">
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-current opacity-40" />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 border-t pt-3 text-xs leading-relaxed text-dim" style={{ borderColor: "var(--border-subtle)" }}>
                    {selected.detailed}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function VersionArchive() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(RELEASES[0].version);
  const needle = query.trim().toLowerCase();
  const matches = RELEASES.filter((release) => {
    if (!needle) return true;
    const hay = `${release.version} ${release.title} ${release.concise.join(" ")} ${release.detailed}`.toLowerCase();
    return hay.includes(needle);
  });
  const current = matches.find((release) => release.version === selected) ?? matches[0];

  return (
    <section id="archive" className="mt-16">
      <p className="stamp">Archive</p>
      <h2 className="display mt-3 text-3xl text-ink sm:text-4xl">
        Every release, from {RELEASES[0].version} back to {RELEASES[RELEASES.length - 1].version}.
      </h2>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-steel sm:text-base">
        The cause, the behavior, and which side of the cable changed. Search a version, a file, or a symptom.
      </p>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search versions"
        className="mt-5 w-full max-w-md rounded-full border bg-well px-4 py-2 text-sm text-ink"
        style={{ borderColor: "var(--border-default)" }}
        aria-label="Search the version archive"
      />
      <div className="mt-4 grid gap-3 lg:grid-cols-[16rem_1fr]">
        <div className="flex max-h-[32rem] flex-col gap-1 overflow-y-auto rounded-card border bg-panel p-2" style={{ borderColor: "var(--border-subtle)" }}>
          {matches.map((release) => (
            <button
              key={release.version}
              type="button"
              onClick={() => {
                setSelected(release.version);
                playSelectItem();
              }}
              className={`rounded-inner px-3 py-2 text-left text-xs ${current?.version === release.version ? "bg-well text-ink" : "text-steel"}`}
            >
              <span className="font-mono">v{release.version}</span>
              <span className="mt-1 block">{release.title}</span>
            </button>
          ))}
          {matches.length === 0 && <p className="px-3 py-4 text-sm text-dim">No release matches that search.</p>}
        </div>
        {current && (
          <article className="rounded-card border bg-panel p-5" style={{ borderColor: "var(--border-subtle)" }}>
            <p className="font-mono text-xs text-dim">v{current.version}</p>
            <h3 className="mt-2 font-display text-2xl text-ink">{current.title}</h3>
            <div className="mt-3">
              <Badges platforms={current.platforms} />
            </div>
            <ul className="mt-4 space-y-2 text-sm text-steel">
              {current.concise.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-4 border-t pt-4 text-sm leading-relaxed text-steel" style={{ borderColor: "var(--border-subtle)" }}>
              {current.detailed}
            </p>
          </article>
        )}
      </div>
    </section>
  );
}
