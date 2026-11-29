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
    body: "Spefi starts a specialUse foreground service, takes a partial wake lock, and pins process sockets to cellular. The cable opens a USB accessory. The adb port stays off unless the debug checkbox is on.",
  },
  {
    title: "AOA handshake",
    body: "The Mac sends control requests 51, 52, and 53, then closes that handle. Strings are Spefi, Tether, USB tether, 1, https://spefi.dev, spefi-1. The phone comes back as 18d1:2d00 or 2d01. Only interface 0 is claimed.",
  },
  {
    title: "Hello",
    body: "spefi-tun exchanges HELLO on the bulk pipe before any route changes. Both sides read 32 KB USB chunks and parse frames in memory. A 4-byte accessory read would drop the rest of the packet.",
  },
  {
    title: "utun routes",
    body: "Two IPv4 /1 routes and two IPv6 /1 routes point at utun. Loopback stays on lo0. The accessory pipe is USB, not an IP route, so it cannot capture itself. Wi-Fi can be off.",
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
    body: "USB unplug fails the bulk read, so utun, the /1 routes, and the DNS override come down immediately. The phone notification stays until Stop, so the process is still awake when the cable returns.",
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
          Android foreground relay and a macOS menu bar app. The cable is Android
          Open Accessory, not adb. This preview is the architecture and the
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
          "USB accessory prompt. Developer Options stay off",
          "32 KB accessory reads, frames parsed in memory",
          "specialUse foreground service, partial wake lock, cellular bind",
          "127.0.0.1:8400 only if the ADB checkbox is on",
        ]} />
        <Card icon={Cable} title="USB" lines={[
          "AOA 2.0 bulk, interface 0 only",
          "Identity Spefi / Tether / 1",
          "VID 18D1, PID 2D00 or 2D01",
          "adb forward is a debug flag, not the default",
        ]} />
        <Card icon={Laptop} title="macOS" lines={[
          "Menu bar app. Unsandboxed ad-hoc build",
          "spefi-tun links IOKit. No USB entitlement",
          "Root helper opens utun",
          "Routes 0/1 and 128/1, not networksetup on Wi-Fi",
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
          <li>ADB needs Developer Options. AOA is the normal path because Android prompts to open Spefi when the cable is plugged in.</li>
          <li>A SOCKS proxy still needs something to capture packets when no network service is up. That something is utun or a Network Extension.</li>
        </ul>
      </section>

      <section className="rounded-lg border border-warn bg-surface p-4">
        <h2 className="text-lg font-semibold text-warn">300 Mbps, with the real ceiling named</h2>
        <p className="mt-2 leading-relaxed text-muted">
          The 5G path is a normal phone socket, so it is not limited by a 64 KB TCP window: the Mac advertises window scale 7.
          USB-C bulk is enough for 300 Mbps. The ceiling is one shared frame stream, which can head-of-line block. Ping is not implemented — Android blocks raw ICMP.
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
          "Run the app on the phone. Leave Developer Options off.",
          "Tap Start tethering and leave the notification visible. Plug in the cable and accept the USB accessory prompt. The filter matches Spefi / Tether / 1.",
          "Tap Allow background running. On Xiaomi, Oppo, Vivo, and Samsung also set Unrestricted battery and autostart. The ADB checkbox stays off unless you are debugging.",
        ]}
      />
      <Guide
        title="Mac tonight, no paid developer account"
        lines={[
          "On the Mac, from the macos folder, run chmod +x build.sh and then ./build.sh. clang compiles aoa.c. swiftc links spefi-tun with -import-objc-header Sources/Tun/aoa.h and the IOKit and CoreFoundation frameworks.",
          "Right-click Spefi.app and choose Open the first time so Gatekeeper accepts the ad-hoc signature. The icon is a cable in the menu bar, not a Dock icon.",
          "No USB entitlement is required. The helper is unsandboxed. Quit Android File Transfer if it already holds the phone.",
          "Start the phone service, plug in the cable, accept the accessory prompt, then press Connect. The password dialog is the utun helper. adb is not downloaded unless ADB debug fallback is on.",
          "Unplug or Disconnect removes the /1 routes and restores the DNS state that was saved before connect.",
        ]}
      />
      <Guide
        title="Packet tunnel, paid team only"
        lines={[
          "A free Apple ID cannot grant com.apple.developer.networking.networkextension / packet-tunnel-provider. Do not ad-hoc sign that entitlement.",
          "Add an app extension target whose principal class is PacketTunnelProvider, using PacketTunnel.Info.plist and PacketTunnel.entitlements.",
          "Embed the appex with a development profile that includes Network Extensions. That extension still uses the adb fallback. AOA stays in the unsandboxed root helper.",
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
