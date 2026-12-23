import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { UpdateLog } from "./update-log";
import { playButtonClick, playSwitchToggle } from "@/lib/soundFx";

const STEPS = [
  { title: "Cable detected", body: "The Mac sees your Android phone on the USB-C cable.", badge: "USB", ms: 12 },
  { title: "AOA 2.0 check", body: "The Mac asks if the phone can switch into a direct accessory connection.", badge: "Req 51", ms: 18 },
  { title: "Spefi identity sent", body: "The phone learns this cable belongs to Spefi, not a file-transfer app.", badge: "Req 52", ms: 41 },
  { title: "Direct USB mode", body: "The phone switches the cable into Spefi’s own connection.", badge: "Req 53", ms: 9 },
  { title: "High-speed tunnel open", body: "Mac apps get a normal connection. There is no proxy to configure.", badge: "IPv4 + IPv6", ms: 420 },
  { title: "5G and carrier DNS live", body: "Traffic leaves on mobile data, using the phone’s DNS.", badge: "DNS", ms: 6 },
];

const spring = { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.8 };

export function Lab() {
  const [wifi, setWifi] = useState(false);
  const [awake, setAwake] = useState(true);
  const [dev, setDev] = useState(false);
  const [adb, setAdb] = useState(false);
  const [tab, setTab] = useState<"overview" | "flow" | "dns">("overview");
  const [step, setStep] = useState(-1);
  const [clock, setClock] = useState(0);

  const adbBlocked = adb && !dev;
  const spefiUp = !adbBlocked;
  const spefiMbps = !spefiUp ? 0 : adb ? 48 : 312;
  const spefiMs = !spefiUp ? "—" : adb ? "18 ms" : "4 ms";
  const legacyUp = wifi && awake;
  const legacyMbps = legacyUp ? 42 : 0;

  const legacyNote = !wifi
    ? "Hotspot and SOCKS5 need the Mac’s Wi-Fi. The radio is off, so that path is gone."
    : !awake
      ? "The screen locked. Android Doze stopped the proxy app."
      : "Wi-Fi is on and the screen is awake, so the old proxy can limp along. It still dies if either changes.";

  const spefiNote = adbBlocked
    ? "ADB is only a debug fallback. It stays locked while Developer Options are off. AOA 2.0 does not need them."
    : adb
      ? "ADB is unlocked because Developer Options are on. It works, but it is slower. The normal path is AOA 2.0."
      : "Spefi stays on the USB-C cable. Wi-Fi, a locked screen, and Developer Options do not matter.";

  const handshakeTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(handshakeTimer.current), []);

  function runHandshake() {
    window.clearTimeout(handshakeTimer.current);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setStep(STEPS.length - 1);
      setClock(STEPS.reduce((sum, item) => sum + item.ms, 0));
      return;
    }
    setStep(0);
    setClock(0);
    let i = 0;
    let elapsed = 0;
    const tick = () => {
      elapsed += STEPS[i].ms;
      setClock(elapsed);
      setStep(i);
      i += 1;
      handshakeTimer.current = i < STEPS.length ? window.setTimeout(tick, 320) : undefined;
    };
    tick();
  }

  function chooseTransport(nextAdb: boolean) {
    playSwitchToggle(nextAdb);
    setAdb(nextAdb);
  }

  return (
    <section id="sandbox" className="scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="stamp">Sandbox</p>
          <h2 className="display mt-3 text-4xl text-ink sm:text-5xl">See what actually stays online.</h2>
          <p className="mt-4 text-sm leading-relaxed text-steel">
            Flip each switch. The old hotspot and SOCKS5 path drops. Spefi on the cable does not.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Switch label="MacBook Wi-Fi radio" off="OFF" on="ON" checked={wifi} onChange={setWifi} />
            <Switch label="Android screen" off="LOCKED / DOZE" on="AWAKE" checked={awake} onChange={setAwake} />
            <Switch label="Developer Options" off="OFF" on="ON" checked={dev} onChange={setDev} />
            <div className="rounded-card border bg-well px-3 py-3" style={{ borderColor: "var(--border-subtle)" }}>
              <p className="text-sm text-ink">Transport</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <TransportButton active={!adb} label="AOA 2.0 Direct" hint="Always available" onClick={() => chooseTransport(false)} />
                <TransportButton
                  active={adb}
                  label="ADB fallback"
                  hint={dev ? "Debug only" : "Locked"}
                  locked={!dev}
                  onClick={() => chooseTransport(true)}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <PathCard
              name="Legacy hotspot / SOCKS5"
              up={legacyUp}
              mbps={legacyMbps}
              latency={legacyUp ? "40 ms" : "—"}
              status={legacyUp ? "Linked" : "Dropped"}
              tone="drop"
              note={legacyNote}
            />
            <PathCard
              name={adb && !adbBlocked ? "Spefi · ADB fallback" : "Spefi · AOA 2.0"}
              up={spefiUp}
              mbps={spefiMbps}
              latency={spefiMs}
              status={adbBlocked ? "ADB locked" : "Live"}
              tone={adbBlocked ? "drop" : "live"}
              note={spefiNote}
            />
          </div>

          <motion.button
            type="button"
            onClick={() => {
              playButtonClick();
              runHandshake();
            }}
            whileTap={{ scale: 0.98 }}
            transition={spring}
            className="mt-6 min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-void"
          >
            Watch the cable connect
          </motion.button>
          <ol className="mt-4 flex flex-col gap-2">
            {STEPS.map((item, index) => {
              const done = index < step;
              const current = index === step;
              return (
                <li
                  key={item.title}
                  className="rounded-card border px-3 py-2"
                  style={{
                    borderColor: current ? "var(--copper)" : "var(--border-subtle)",
                    background: current ? "color-mix(in srgb, var(--copper) 10%, transparent)" : "transparent",
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-sm ${index <= step ? "text-ink" : "text-dim"}`}>
                        <span className="mr-2 font-mono text-[11px]">{done ? "✓" : `0${index + 1}`}</span>
                        {item.title}
                      </p>
                      {index <= step && <p className="mt-1 text-xs leading-relaxed text-steel">{item.body}</p>}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="rounded-full border px-2 py-0.5 font-mono text-[10px] text-dim" style={{ borderColor: "var(--border-default)" }}>
                        {item.badge}
                      </span>
                      <span className="tabular font-mono text-[11px] text-steel">{index <= step ? `${item.ms} ms` : "—"}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="stamp mt-2 tabular">elapsed {clock} ms</p>
        </div>

        <div className="min-w-0">
          <div className="min-w-0 rounded-card border bg-panel p-4 sm:p-5" style={{ borderColor: "var(--border-subtle)" }}>
            <div className="flex items-center justify-between gap-3">
              <p className="stamp">Connection manifest</p>
              <a href="/github#wire" className="font-mono text-[10px] tracking-widest text-copper">
                RAW SPECS
              </a>
            </div>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Manifest views">
              {([
                ["overview", "Overview"],
                ["flow", "How traffic flows"],
                ["dns", "DNS & streaming"],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={tab === id}
                  onClick={() => {
                    playButtonClick();
                    setTab(id);
                  }}
                  className="relative min-h-11 rounded-full border border-[var(--border-subtle)] px-3 text-xs sm:rounded-inner sm:border-0"
                >
                  {tab === id && <motion.span layoutId="manifest-tab" className="absolute inset-0 rounded-full bg-well sm:rounded-inner" transition={spring} />}
                  <span className={`relative ${tab === id ? "text-ink" : "text-dim"}`}>{label}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 min-h-64 border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
              {tab === "overview" && <Overview />}
              {tab === "flow" && <Flow />}
              {tab === "dns" && <Dns />}
            </div>
          </div>
          <UpdateLog />
        </div>
      </div>
    </section>
  );
}

function TransportButton({
  active,
  label,
  hint,
  locked,
  onClick,
}: {
  active: boolean;
  label: string;
  hint: string;
  locked?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-inner border px-3 py-2 text-left"
      style={{
        borderColor: active ? (locked ? "var(--color-drop)" : "var(--copper)") : "var(--border-default)",
        background: active ? "color-mix(in srgb, var(--color-ink) 8%, transparent)" : "transparent",
      }}
    >
      <span className={`block text-xs ${active ? "text-ink" : "text-steel"}`}>{label}</span>
      <span className={`mt-1 block font-mono text-[10px] ${locked && active ? "text-drop" : "text-dim"}`}>{hint}</span>
    </button>
  );
}

function PathCard({
  name,
  up,
  mbps,
  latency,
  status,
  tone,
  note,
}: {
  name: string;
  up: boolean;
  mbps: number;
  latency: string;
  status: string;
  tone: "live" | "drop";
  note: string;
}) {
  const color = tone === "live" && up ? "var(--color-live)" : "var(--color-drop)";
  return (
    <article className="rounded-card border bg-panel p-3" style={{ borderColor: "var(--border-subtle)" }}>
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 text-sm text-ink">{name}</p>
        <span className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10px]" style={{ color, background: "color-mix(in srgb, currentColor 12%, transparent)" }}>
          {status}
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-well">
        <div className="relative h-full" style={{ width: up ? "100%" : "8%", background: up ? "color-mix(in srgb, var(--color-sapphire) 35%, transparent)" : "var(--color-drop)" }}>
          {up && <span className="flow-slide absolute inset-y-0 w-1/3" style={{ background: "var(--sapphire)" }} />}
        </div>
      </div>
      <div className="mt-3 flex justify-between font-mono text-[11px] text-steel">
        <span className="tabular">{mbps} Mbps</span>
        <span className="tabular">{latency}</span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-steel">{note}</p>
    </article>
  );
}

function Switch({
  label,
  off,
  on,
  checked,
  onChange,
}: {
  label: string;
  off: string;
  on: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-card border bg-well px-3 py-2" style={{ borderColor: "var(--border-subtle)" }}>
      <div className="min-w-0">
        <p className="text-sm text-ink">{label}</p>
        <p className="break-words font-mono text-[11px] text-dim">{checked ? on : off}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => {
          playSwitchToggle(!checked);
          onChange(!checked);
        }}
        className="relative h-8 w-14 shrink-0 overflow-hidden rounded-full border"
        style={{
          borderColor: "var(--border-strong)",
          background: checked ? "var(--color-ink)" : "var(--color-void)",
        }}
      >
        <motion.span
          className="absolute top-0.5 left-0 size-6 rounded-full"
          animate={{ x: checked ? 26 : 2, backgroundColor: checked ? "var(--color-void)" : "var(--color-copper)" }}
          transition={spring}
        />
      </button>
    </div>
  );
}

function Overview() {
  const rows = [
    ["What it is", "A direct USB-C internet link from Android to Mac"],
    ["How", "AOA 2.0. Not a SOCKS5 proxy, and not a hotspot"],
    ["You need", "A cable. Not Wi-Fi, ADB, or Developer Options"],
    ["Version", "4.03"],
    ["URL", "https://spefi.pages.dev"],
  ];
  return (
    <div className="flex flex-col gap-1 text-sm">
      {rows.map(([key, value]) => (
        <div key={key} className="flex flex-col gap-0.5 border-b py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4" style={{ borderColor: "var(--border-subtle)" }}>
          <span className="text-dim">{key}</span>
          <span className="min-w-0 break-words text-ink sm:text-right">{value}</span>
        </div>
      ))}
      <a href="/github#wire" className="mt-3 text-sm text-copper">
        Developers: wire frames and the routing table are on the GitHub page.
      </a>
    </div>
  );
}

function Flow() {
  const rows = [
    ["Mac apps", "Open a normal connection. They never see a proxy setting."],
    ["The cable", "AOA 2.0 carries that traffic as a direct USB link."],
    ["The phone", "Opens a real connection on mobile data and sends the reply back."],
    ["ADB", "Optional debug path only. Leave Developer Options off for everyday use."],
  ];
  return (
    <div className="flex flex-col gap-3 text-sm leading-relaxed text-steel">
      {rows.map(([title, body]) => (
        <p key={title}>
          <span className="text-ink">{title}. </span>
          {body}
        </p>
      ))}
    </div>
  );
}

function Dns() {
  return (
    <div className="flex flex-col gap-3 text-sm leading-relaxed text-steel">
      <p>
        <span className="text-ink">Dual-stack. </span>
        Spefi speaks IPv4 and IPv6, so modern sites and apps are not stuck on one or the other.
      </p>
      <p>
        <span className="text-ink">Carrier DNS. </span>
        When the phone recognizes a major network in the US, UK, India, or Japan, it uses that carrier’s resolvers. Anywhere else, it keeps whatever DNS the phone is already using.
      </p>
      <p>
        <span className="text-ink">4K and gaming. </span>
        Short requests such as DNS, video licenses, and manifests go ahead of a huge download, so a 4K stream does not freeze the rest of the Mac. If a QUIC app misbehaves, the Mac can force that traffic onto TCP.
      </p>
    </div>
  );
}
