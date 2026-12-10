import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { themeVars } from "./theme";
import { UpdateLog } from "./update-log";
import { playButtonClick, playSwitchToggle } from "@/lib/soundFx";

const HANDSHAKE = [
  { name: "IOKit match", ms: 12 },
  { name: "Req 51", ms: 18 },
  { name: "Req 52 strings", ms: 41 },
  { name: "Req 53 start", ms: 9 },
  { name: "Re-enum 18d1:2d00", ms: 420 },
  { name: "Bulk I/O active", ms: 6 },
];

const FRAMES = [
  {
    id: "TCP STREAM",
    hex: "00 00 00 15  06  00 00 00 2A  16 03 01 00 10 …",
    note: "bodyLength 21, type TCP_DATA = 6, connId 42, then the byte stream. Same layout in Protocol.swift and Protocol.kt.",
  },
  {
    id: "UDP/DNS",
    hex: "00 00 00 19  09  00 00 00 07  …dns payload",
    note: "UDP_DATA = 9. DNS to 1.1.1.1 is an ordinary datagram, not a SOCKS handshake.",
  },
  {
    id: "QUIC",
    hex: "00 00 00 3D  09  00 00 00 11  …udp/443",
    note: "QUIC stays on UDP_DATA. The phone splices a real datagram socket onto cellular.",
  },
  {
    id: "CTRL",
    hex: "00 00 00 05  0B  00 00 00 00",
    note: "PING = 11. Body length counts type + id only, five bytes. PONG is type 12.",
  },
];

const spring = { type: "spring" as const, stiffness: 360, damping: 30, mass: 0.8 };

export function Lab() {
  const [wifi, setWifi] = useState(false);
  const [awake, setAwake] = useState(true);
  const [dev, setDev] = useState(false);
  const [aoa, setAoa] = useState(true);
  const [tab, setTab] = useState<"identity" | "hex" | "routes" | "open">("identity");
  const [frame, setFrame] = useState(0);
  const [step, setStep] = useState(-1);
  const [clock, setClock] = useState(0);
  const laneRef = useRef<HTMLCanvasElement>(null);
  const sim = useRef({ wifi, awake, dev, aoa });
  sim.current = { wifi, awake, dev, aoa };

  const legacyUp = wifi && awake;
  const spefiUp = aoa || dev;
  const spefiMbps = spefiUp ? 312 : 0;

  useEffect(() => {
    const node = laneRef.current;
    if (!node) return;
    const context = node.getContext("2d");
    if (!context) return;
    const canvas: HTMLCanvasElement = node;
    const ctx: CanvasRenderingContext2D = context;
    let raf = 0;
    const dots = { legacy: 0, spefi: 0 };
    function draw() {
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 120;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const s = sim.current;
      const legacy = s.wifi && s.awake;
      const live = s.aoa || s.dev;
      const colors = themeVars();
      lane(ctx, 28, w, legacy, dots, "legacy", colors.drop, colors.dim);
      lane(ctx, 78, w, live, dots, "spefi", colors.sapphire, colors.copper);
      ctx.fillStyle = colors.steel;
      ctx.font = "12px JetBrains Mono, ui-monospace, monospace";
      ctx.fillText(legacy ? "LEGACY SOCKS  ·  LINKED" : "LEGACY SOCKS  ·  0 Mbps  ·  DROPPED", 12, 18);
      ctx.fillText(live ? `SPEFI  ·  ${s.aoa ? "AOA" : "ADB"}  ·  312 Mbps` : "SPEFI  ·  ADB BLOCKED", 12, 68);
      raf = requestAnimationFrame(draw);
    }
    function lane(
      context: CanvasRenderingContext2D,
      y: number,
      w: number,
      live: boolean,
      store: { legacy: number; spefi: number },
      key: "legacy" | "spefi",
      a: string,
      b: string,
    ) {
      context.strokeStyle = themeVars().line;
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(12, y);
      context.lineTo(w - 12, y);
      context.stroke();
      if (!live) return;
      store[key] = (store[key] + (key === "spefi" ? 3.2 : 1.4)) % (w + 40);
      for (let i = 0; i < 8; i += 1) {
        const x = ((store[key] + i * 48) % (w + 20)) - 10;
        context.fillStyle = i % 2 === 0 ? a : b;
        context.fillRect(x, y - 3, 10, 6);
      }
    }
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  function runHandshake() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const total = HANDSHAKE.reduce((sum, item) => sum + item.ms, 0);
      setStep(HANDSHAKE.length - 1);
      setClock(total);
      return;
    }
    setStep(0);
    setClock(0);
    let i = 0;
    let elapsed = 0;
    const tick = () => {
      elapsed += HANDSHAKE[i].ms;
      setClock(elapsed);
      setStep(i);
      i += 1;
      if (i < HANDSHAKE.length) window.setTimeout(tick, 280);
    };
    tick();
  }

  return (
    <section id="sandbox" className="scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
        <div>
          <p className="stamp">Sandbox</p>
          <h2 className="display mt-3 text-4xl text-ink sm:text-5xl">Break the old path. Keep this one.</h2>
          <div className="mt-6 flex flex-col gap-3">
            <Switch label="MacBook Wi-Fi radio" off="OFF" on="ON" checked={wifi} onChange={setWifi} />
            <Switch label="Android screen" off="LOCKED / DOZE" on="AWAKE" checked={awake} onChange={setAwake} />
            <Switch label="Developer Options" off="OFF" on="ON" checked={dev} onChange={setDev} />
            <Switch label="Transport" off="--adb fallback" on="AOA 2.0 direct" checked={aoa} onChange={setAoa} />
          </div>
          <div className="mt-5 h-36 rounded-card border bg-well" style={{ borderColor: "var(--border-subtle)" }}>
            <canvas ref={laneRef} className="lane-canvas h-full w-full" />
          </div>
          <p className="mt-3 text-sm text-steel">
            {legacyUp
              ? "Legacy SOCKS is only up while Wi-Fi and the screen stay awake."
              : "Legacy SOCKS is dropped. Wi-Fi offline or Doze kills that proxy."}{" "}
            {spefiUp
              ? `Spefi holds ${spefiMbps} Mbps ${aoa ? "on the accessory pipe" : "through the adb fallback"}.`
              : "The adb fallback cannot start while Developer Options are off."}
          </p>
          <motion.button
            type="button"
            onClick={() => {
              playButtonClick();
              runHandshake();
            }}
            whileTap={{ scale: 0.98 }}
            transition={spring}
            className="mt-5 min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-void"
          >
            Step through AOA handshake
          </motion.button>
          <ol className="mt-4 flex flex-col gap-2">
            {HANDSHAKE.map((item, index) => (
              <li key={item.name} className="flex items-center justify-between gap-3 font-mono text-xs">
                <span className={`min-w-0 break-words ${index <= step ? "text-ink" : "text-dim"}`}>
                  0{index + 1} {item.name}
                </span>
                <span className="tabular text-steel">{index <= step ? `${item.ms} ms` : "—"}</span>
              </li>
            ))}
          </ol>
          <p className="stamp mt-2 tabular">elapsed {clock} ms</p>
        </div>

        <div>
        <div className="min-w-0 rounded-card border bg-panel p-4 sm:p-5" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center justify-between gap-3">
            <p className="stamp">Connection manifest</p>
            <span className="font-mono text-[10px] tracking-widest text-dim">USB DESCRIPTOR</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2" role="tablist">
            {(["identity", "hex", "routes", "open"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  playButtonClick();
                  setTab(item);
                }}
                className="relative min-h-11 px-3 font-mono text-xs uppercase"
              >
                {tab === item && (
                  <motion.span layoutId="manifest-tab" className="absolute inset-0 rounded-inner bg-well" transition={spring} />
                )}
                <span className={`relative ${tab === item ? "text-ink" : "text-dim"}`}>{item}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 min-h-64 border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
            {tab === "identity" && <Identity />}
            {tab === "hex" && (
              <div>
                <div className="flex flex-wrap gap-2">
                  {FRAMES.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        playButtonClick();
                        setFrame(index);
                      }}
                      className={`min-h-11 rounded-full border px-3 font-mono text-[11px] ${frame === index ? "border-copper text-ink" : "text-steel"}`}
                      style={{ borderColor: frame === index ? "var(--copper)" : "var(--border-default)" }}
                    >
                      {item.id}
                    </button>
                  ))}
                </div>
                <p className="tabular mt-4 break-all font-mono text-sm leading-7 text-sapphire">{FRAMES[frame].hex}</p>
                <p className="mt-3 text-sm leading-relaxed text-steel">{FRAMES[frame].note}</p>
              </div>
            )}
            {tab === "routes" && <Routes aoa={aoa} dev={dev} wifi={wifi} awake={awake} />}
            {tab === "open" && <OpenMac />}
          </div>
        </div>
        <UpdateLog />
        </div>
      </div>
    </section>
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

function Identity() {
  const rows = [
    ["Manufacturer", "Spefi"],
    ["Description", "USB tether"],
    ["Version", "2.88"],
    ["URL", "https://spefi.pages.dev"],
  ];
  return (
    <div className="flex flex-col gap-1 text-sm">
      {rows.map(([key, value]) => (
        <div key={key} className="flex flex-col gap-0.5 border-b py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4" style={{ borderColor: "var(--border-subtle)" }}>
          <span className="text-dim">{key}</span>
          <span className="min-w-0 break-all font-mono text-ink sm:text-right">{value}</span>
        </div>
      ))}
    </div>
  );
}

function OpenMac() {
  return (
    <div className="flex flex-col gap-4 text-sm leading-relaxed text-steel">
      <p>
        macOS blocks the first launch. The app is ad-hoc signed, not notarized, and the browser marks the download as quarantined.
      </p>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-dim">System Settings</p>
        <ol className="mt-2 flex flex-col gap-1.5">
          <li>Click Done. Do not click Move to Bin.</li>
          <li>Open System Settings, then Privacy & Security.</li>
          <li>Under Security, click Open Anyway next to “Spefi”.</li>
          <li>Enter your password and confirm Open. The mark stays in the menu bar.</li>
        </ol>
      </div>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-widest text-dim">Or strip the quarantine flag</p>
        <pre className="code-scroll mt-2 font-mono text-[12px] leading-6 text-sapphire sm:text-xs">{`xattr -dr com.apple.quarantine /Applications/Spefi.app
open /Applications/Spefi.app`}</pre>
      </div>
    </div>
  );
}

function Routes({ aoa, dev, wifi, awake }: { aoa: boolean; dev: boolean; wifi: boolean; awake: boolean }) {
  if (!aoa && !dev) {
    return <p className="text-sm text-drop">adb forward is not installed. Developer Options are off, and that is the normal state.</p>;
  }
  return (
    <div className="overflow-x-auto font-mono text-xs leading-7 text-steel">
      <p className="text-ink">{aoa ? "pipe  18d1:2d00  interface 0" : "pipe  127.0.0.1:8400  adb forward"}</p>
      <p>0.0.0.0/1      → utun</p>
      <p>128.0.0.0/1    → utun</p>
      <p>::/1 and 8000::/1 → utun</p>
      <p>lo0            bypass</p>
      <p>DNS            1.1.1.1 / 8.8.8.8</p>
      {wifi && <p className="mt-3 text-dim">Wi-Fi is up. Spefi still does not attach a proxy to that service.</p>}
      {!awake && <p className="text-dim">Screen is locked. The partial wake lock keeps the phone relay alive.</p>}
    </div>
  );
}
