import { useEffect, useRef, useState } from "react";
import { trackProgress, useCompactChapters } from "./smooth";
import type { ConduitHandle } from "./conduit-engine";

const BEATS = [
  {
    title: "Wi-Fi off. Still online.",
    body: "macOS opens a utun interface, then installs two IPv4 /1 routes and a global DNS override to 1.1.1.1 and 8.8.8.8. The Wi-Fi service is never configured, so a dead radio cannot drop the path.",
  },
  {
    title: "Zero Developer Mode.",
    body: "The Mac sends AOA requests 51, 52, and 53, drops that USB handle, and waits for the phone to return as 18d1:2d00 or 18d1:2d01. Only bulk interface 0 is claimed.",
  },
  {
    title: "32 KB bulk. Zero drops.",
    body: "AccessoryReader reads 32 KB at a time and parses frames in memory. A 4-byte read would discard the rest of the USB packet. The phone holds a specialUse foreground service, a partial wake lock, and sockets bound to TRANSPORT_CELLULAR.",
  },
];

const METRICS = [
  { value: "300+ Mbps", note: "5G over USB-C. The Mac advertises a 256 KB upload window with window scaling." },
  { value: "32 KB", note: "Single-shot AOA bulk read buffer, parsed in memory." },
  { value: "0", note: "Wi-Fi networks or Developer Options required." },
  { value: "18d1:2d00", note: "Direct IOKit interface 0 bulk pipe. --adb stays a debug fallback." },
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
        <div className="mx-auto flex max-w-xl flex-col gap-8">
          {BEATS.map((beat) => (
            <article key={beat.title} className="min-w-0">
              <Schematic on />
              <h2 className="display mt-4 text-4xl text-ink">{beat.title}</h2>
              <p className="mt-4 text-sm leading-relaxed text-steel">{beat.body}</p>
            </article>
          ))}
          <div className="grid grid-cols-2 gap-3">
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

function Schematic({ on }: { on: boolean }) {
  return (
    <svg width={112} height={40} className={on ? "schematic on h-10 w-28" : "schematic h-10 w-28"} viewBox="0 0 120 36" aria-hidden="true">
      <path d="M2 18 H118" fill="none" stroke="var(--copper)" strokeWidth="1.5" />
      <path d="M2 26 H80" fill="none" stroke="var(--sapphire)" strokeWidth="1.5" />
    </svg>
  );
}
