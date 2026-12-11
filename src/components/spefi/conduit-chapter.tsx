import { useEffect, useRef, useState } from "react";
import { trackProgress, useCompactChapters } from "./smooth";
import type { ConduitHandle } from "./conduit-engine";

const BEATS = [
  {
    title: "Wi-Fi off. Still online.",
    body: "Turn the Mac’s Wi-Fi off. Spefi keeps the internet on the USB-C cable, so a dead radio cannot drop you. Hotspot and SOCKS5 proxy apps cannot do that.",
  },
  {
    title: "No Developer Options.",
    body: "The phone stays a normal Android device. Spefi uses AOA 2.0, a direct USB mode. ADB is only an optional debug fallback, and it stays off unless you turn Developer Options on.",
  },
  {
    title: "5G, without the phone falling asleep.",
    body: "The phone keeps a small ongoing notification and a wake lock, so locking the screen does not kill the link. Traffic uses the mobile network, not the phone’s Wi-Fi.",
  },
];

const METRICS = [
  { value: "300+ Mbps", note: "5G over one USB-C cable. Fast enough for 4K streaming and game downloads." },
  { value: "Zero", note: "Wi-Fi networks or Developer Options. Plug in, allow the accessory once, and you are online." },
  { value: "IPv4 + IPv6", note: "Dual-stack, plus Carrier DNS for major networks in the US, UK, India, and Japan." },
  { value: "4K ready", note: "Fair scheduling keeps video and pages moving. Optional TCP fallback if QUIC misbehaves." },
];

export function ConduitChapter() {
  const trackRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [band, setBand] = useState(0);
  const compact = useCompactChapters();

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    if (compact || !canvas || !track) return;
    let handle: ConduitHandle | undefined;
    let disposed = false;
    let progress = 0;
    const stop = trackProgress(track, 0, (value) => {
      progress = value;
      handle?.setProgress(value);
      setBand(Math.min(3, Math.floor(value * 4)));
    });
    void import("./conduit-engine").then(({ mountConduit }) => {
      if (disposed) return;
      handle = mountConduit(canvas, false);
      handle.setProgress(progress);
    }).catch((error) => console.warn("Path animation unavailable", error));
    return () => {
      disposed = true;
      stop();
      handle?.destroy();
    };
  }, [compact]);

  if (compact) {
    return (
      <section id="path" className="scroll-mt-24 px-4 py-16 sm:px-6">
        <div className="mx-auto flex max-w-xl flex-col gap-4">
          <MobileConduit />
          {BEATS.map((beat) => (
            <article key={beat.title} className="min-w-0 rounded-card border border-[var(--border-subtle)] bg-panel p-4">
              <h2 className="display text-3xl text-ink">{beat.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-steel">{beat.body}</p>
            </article>
          ))}
          <div className="grid grid-cols-2 gap-3 max-[359px]:grid-cols-1">
            {METRICS.map((metric) => (
              <article key={metric.value} className="min-w-0 rounded-card border bg-panel p-3" style={{ borderColor: "var(--border-default)" }}>
                <p className="break-words font-mono text-lg text-ink">{metric.value}</p>
                <p className="mt-2 text-xs leading-relaxed text-steel">{metric.note}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={trackRef} id="path" className="conduit-track">
      <div className="conduit-stage">
        <canvas ref={canvasRef} className="absolute inset-0" />
        <div
          className="conduit-fade pointer-events-none absolute inset-0"
        />
        <div className="relative flex h-full items-center px-5 sm:px-10 lg:px-16">
          <div className="relative h-[24rem] w-full max-w-xl sm:h-[28rem]">
            {BEATS.map((beat, index) => (
              <article key={beat.title} className={`absolute inset-0 ${band === index ? "beat on" : "beat"}`}>
                <Schematic on={band === index} />
                <h2 className="display mt-4 text-4xl text-ink sm:text-5xl lg:text-6xl">{beat.title}</h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-steel sm:text-base">{beat.body}</p>
              </article>
            ))}
            <div className={`absolute inset-0 grid grid-cols-2 content-center gap-3 ${band === 3 ? "beat on" : "beat"}`}>
              {METRICS.map((metric) => (
                <article key={metric.value} className="glass pointer-events-auto rounded-card border p-3 sm:p-4" style={{ borderColor: "var(--border-default)" }}>
                  <p className="tabular font-mono text-lg text-ink sm:text-2xl">{metric.value}</p>
                  <p className="mt-2 text-xs leading-relaxed text-steel sm:text-sm">{metric.note}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MobileConduit() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="overflow-hidden rounded-card border border-[var(--border-default)] bg-panel">
      <svg width={280} height={98} viewBox="0 0 480 168" className="block h-auto w-full" aria-hidden="true">
        <defs>
          <linearGradient id="conduit-track-light">
            <stop stopColor="var(--copper)" stopOpacity="0" />
            <stop offset=".5" stopColor="var(--copper)" />
            <stop offset="1" stopColor="var(--sapphire)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="conduit-ring-light" x2="0" y2="1">
            <stop stopColor="var(--copper)" />
            <stop offset="1" stopColor="var(--copper)" stopOpacity=".2" />
          </linearGradient>
        </defs>
        <path d="M0 74h480M0 84h480M0 94h480" fill="none" stroke="url(#conduit-track-light)" opacity=".55" />
        <ellipse cx="240" cy="84" rx="54" ry="65" fill="none" stroke="var(--copper)" strokeWidth="12" opacity=".12" transform="rotate(28 240 84)" />
        <ellipse cx="240" cy="84" rx="49" ry="61" fill="none" stroke="url(#conduit-ring-light)" strokeWidth="3" transform="rotate(28 240 84)" />
        <ellipse cx="240" cy="84" rx="41" ry="53" fill="none" stroke="var(--copper)" opacity=".35" transform="rotate(28 240 84)" />
        {[46, 112, 178, 244, 310, 376, 442].map((x, index) => (
          <g key={x} transform={`translate(${x} ${index % 2 === 0 ? 74 : 94})`}>
            <rect
              className="mobile-conduit-packet"
              x="-7"
              y="-2"
              width="14"
              height="4"
              rx="2"
              fill={index % 2 === 0 ? "var(--copper)" : "var(--sapphire)"}
              style={{ animationDelay: `${-index * 0.43}s`, animationPlayState: visible ? "running" : "paused" }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function Schematic({ on }: { on: boolean }) {
  return (
    <svg width={112} height={40} className={on ? "schematic on h-10 w-28" : "schematic h-10 w-28"} viewBox="0 0 120 36" aria-hidden="true">
      <path d="M2 18 H118" fill="none" stroke="var(--copper)" strokeWidth="1.5" />
      <path d="M2 26 H80" fill="none" stroke="var(--sapphire)" strokeWidth="1.5" />
    </svg>
  );
}
