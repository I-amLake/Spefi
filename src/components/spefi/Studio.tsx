import { useMemo, useState } from "react";
import {
  Cable,
  Check,
  Copy,
  Download,
  Laptop,
  Radio,
  Smartphone,
} from "lucide-react";
import { sourceFiles, type SourceFile } from "@/lib/spefi-files";
import { cn } from "@/lib/utils";

type Tab = "stack" | "path" | "source" | "build";

const tabs: { id: Tab; label: string }[] = [
  { id: "stack", label: "Stack" },
  { id: "path", label: "Path" },
  { id: "source", label: "Source" },
  { id: "build", label: "Build" },
];

const steps = [
  {
    title: "Phone service",
    body: "Spefi starts a specialUse foreground service, takes a partial wake lock, pins process sockets to cellular, and listens on 127.0.0.1:8400.",
  },
  {
    title: "USB forward",
    body: "The Mac menu bar app runs adb forward tcp:8400 tcp:8400. That hop is USB bulk, not Wi-Fi and not usbmux.",
  },
  {
    title: "Hello",
    body: "spefi-tun, running as root, connects to its own localhost:8400 and exchanges HELLO before any routes change.",
  },
  {
    title: "utun routes",
    body: "Two IPv4 /1 routes and two IPv6 /1 routes point at utun. Loopback stays on lo0, so the adb socket is not captured. Wi-Fi can be off.",
  },
  {
    title: "DNS",
    body: "State:/Network/Global/DNS becomes 1.1.1.1 and 8.8.8.8. Lookups are ordinary UDP/53 inside the tunnel, not a SOCKS handshake.",
  },
  {
    title: "Splice",
    body: "The Mac NAT turns each TCP flow into TCP_OPEN plus a byte stream. The phone opens a real socket on cellular. Window scale 7 keeps the local window near 8 MB.",
  },
  {
    title: "Teardown",
    body: "Disconnect, a missed keepalive, or STOP deletes those routes and restores the previous DNS. The wake lock is released when the phone service stops.",
  },
];

export function Studio() {
  const [tab, setTab] = useState<Tab>("stack");

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="border-b border-border pb-6">
        <p className="font-mono text-xs tracking-widest text-primary">SPEFI</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          USB-C tether that does not touch Wi-Fi
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
          Android foreground relay and a macOS menu bar app. Packets cross a utun
          interface and an adb forward. This preview is the architecture and the
          starter source. A browser cannot open USB or a Mac utun.
        </p>
      </header>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Sections">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "rounded-lg border px-4 py-2 text-sm font-medium",
              tab === item.id
                ? "border-primary bg-primary text-primary-fg"
                : "border-border bg-surface text-fg",
            )}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "stack" && <Stack />}
        {tab === "path" && <Path />}
        {tab === "source" && <SourceBrowser />}
        {tab === "build" && <BuildGuide />}
      </div>
    </main>
  );
}

function Stack() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-3">
        <Card icon={Smartphone} title="Android" lines={[
          "Kotlin foreground service, type specialUse",
          "Partial wake lock and cellular bind",
          "Listens only on 127.0.0.1:8400",
          "TCP splice and UDP datagrams, not a user-space checksum loop",
        ]} />
        <Card icon={Cable} title="USB" lines={[
          "adb forward tcp:8400 tcp:8400",
          "Length-prefixed frames on one TCP stream",
          "Re-applied every 3 seconds",
          "Cable debugging only — wireless adb is captured by the new route",
        ]} />
        <Card icon={Laptop} title="macOS" lines={[
          "Menu bar app, adb bundled or downloaded",
          "Root helper opens utun",
          "Routes 0/1 and 128/1, not networksetup on Wi-Fi",
          "Packet tunnel extension is source-only until a paid team signs it",
        ]} />
      </div>

      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold">Why the old SOCKS setup dies</h2>
        <p className="mt-2 leading-relaxed text-muted">
          <span className="font-mono text-sm text-fg">networksetup -setsocksfirewallproxy "Wi-Fi"</span>{" "}
          attaches a proxy to the Wi-Fi service. When that service is offline, macOS drops it.
          Spefi never configures Wi-Fi. The default route is the utun interface, which exists with the radio off.
        </p>
      </section>

      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Radio className="size-5 text-primary" aria-hidden="true" />
          Rejected alternatives
        </h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-muted">
          <li>usbmux is the iOS lockdownd transport. Android does not speak it.</li>
          <li>AOA re-enumerates the phone as a USB accessory and is not faster than adb bulk on USB-C.</li>
          <li>A SOCKS proxy still needs something to capture packets when no network service is up. That something is utun or a Network Extension.</li>
        </ul>
      </section>

      <section className="rounded-lg border border-warn bg-surface p-4">
        <h2 className="text-lg font-semibold text-warn">300 Mbps, with the real ceiling named</h2>
        <p className="mt-2 leading-relaxed text-muted">
          The 5G path is a normal phone socket, so it is not limited by a 64 KB TCP window: the Mac advertises window scale 7.
          USB-C is enough for 300 Mbps. The risky hop is adb plus a single shared TCP tunnel. Ping is not implemented — Android blocks raw ICMP.
          QUIC is UDP and is relayed.
        </p>
      </section>
    </div>
  );
}

function Card({
  icon: Icon,
  title,
  lines,
}: {
  icon: typeof Cable;
  title: string;
  lines: string[];
}) {
  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <Icon className="size-5 text-primary" aria-hidden="true" />
        {title}
      </h2>
      <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-muted">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

function Path() {
  const [step, setStep] = useState(0);
  const current = steps[step];

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm leading-relaxed text-muted">
        A rehearsal of one connect, not a live tether.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-fg"
          onClick={() => setStep((n) => (n + 1) % steps.length)}
        >
          Next hop
        </button>
        <button
          type="button"
          className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-fg"
          onClick={() => setStep(0)}
        >
          Reset
        </button>
      </div>
      <ol className="flex flex-col gap-2">
        {steps.map((item, index) => (
          <li key={item.title}>
            <button
              type="button"
              onClick={() => setStep(index)}
              className={cn(
                "w-full rounded-lg border px-4 py-3 text-left",
                index === step ? "border-primary bg-surface-2" : "border-border bg-surface",
              )}
            >
              <span className="font-mono text-xs text-primary">0{index + 1}</span>
              <span className="ml-3 font-medium">{item.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <section className="rounded-lg border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold">{current.title}</h2>
        <p className="mt-2 leading-relaxed text-muted">{current.body}</p>
      </section>
    </div>
  );
}

function SourceBrowser() {
  const [filter, setFilter] = useState<"all" | SourceFile["platform"]>("all");
  const files = useMemo(
    () => sourceFiles.filter((file) => filter === "all" || file.platform === filter),
    [filter],
  );
  const [selected, setSelected] = useState(sourceFiles[0]?.path ?? "");
  const active = files.find((file) => file.path === selected) ?? files[0];
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!active) return;
    try {
      await navigator.clipboard.writeText(active.body);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "android", "macos", "doc"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={cn(
              "rounded-lg border px-3 py-2 text-sm",
              filter === item ? "border-primary bg-primary text-primary-fg" : "border-border bg-surface text-fg",
            )}
          >
            {item}
          </button>
        ))}
        <a
          href="/spefi-native.zip"
          download
          className="ml-auto inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg"
        >
          <Download className="size-4" aria-hidden="true" />
          Download project
        </a>
      </div>
      <div className="grid gap-3 lg:grid-cols-[16rem_1fr]">
        <ul className="max-h-screen overflow-auto rounded-lg border border-border bg-surface">
          {files.map((file) => (
            <li key={file.path}>
              <button
                type="button"
                onClick={() => setSelected(file.path)}
                className={cn(
                  "w-full px-3 py-2 text-left font-mono text-xs",
                  active?.path === file.path ? "bg-surface-2 text-primary" : "text-muted",
                )}
              >
                {file.path}
              </button>
            </li>
          ))}
        </ul>
        <section className="min-w-0 rounded-lg border border-border bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-2">
            <h2 className="truncate font-mono text-xs text-fg">{active?.path}</h2>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-fg"
            >
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="max-h-screen overflow-auto p-4 font-mono text-xs leading-snug text-fg">
            {active?.body}
          </pre>
        </section>
      </div>
    </div>
  );
}

function BuildGuide() {
  return (
    <div className="flex flex-col gap-4">
      <Guide
        title="Android"
        lines={[
          "Open the android folder in Android Studio and let it install SDK 35. Accept the Gradle wrapper if it offers to create one.",
          "Run the app on the phone. Turn on USB debugging and accept the RSA prompt.",
          "Tap Start tethering and leave the notification visible. Tap Allow background running. On Xiaomi, Oppo, Vivo, and Samsung also set Unrestricted battery and autostart.",
        ]}
      />
      <Guide
        title="Mac tonight, no paid developer account"
        lines={[
          "On the Mac, from the macos folder, run chmod +x build.sh and then ./build.sh. That produces build/Spefi.app for arm64, macOS 14 or later.",
          "Right-click Spefi.app and choose Open the first time so Gatekeeper accepts the ad-hoc signature. The icon is a cable in the menu bar, not a Dock icon.",
          "Start the phone service, plug in the cable, then press Connect. The password dialog is the utun helper, not your GitHub password. adb is downloaded from Google on first use if it is not already installed.",
          "Disconnect removes the /1 routes and restores the DNS state that was saved before connect.",
        ]}
      />
      <Guide
        title="Packet tunnel, paid team only"
        lines={[
          "A free Apple ID cannot grant com.apple.developer.networking.networkextension / packet-tunnel-provider. Do not ad-hoc sign that entitlement.",
          "Add an app extension target whose principal class is PacketTunnelProvider, using PacketTunnel.Info.plist and PacketTunnel.entitlements.",
          "Embed the appex with a development profile that includes Network Extensions. The extension uses the same NAT and still expects the menu bar app to hold adb forward on port 8400.",
        ]}
      />
    </div>
  );
}

function Guide({ title, lines }: { title: string; lines: string[] }) {
  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <ol className="mt-3 flex list-decimal flex-col gap-3 pl-5 text-sm leading-relaxed text-muted">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
    </section>
  );
}
