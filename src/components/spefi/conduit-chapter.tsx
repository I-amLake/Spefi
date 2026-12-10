import { useEffect, useRef, useState } from "react";
import { ensureSmooth, prefersReducedMotion, syncScrollPosition } from "./smooth";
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
  { value: "300+ Mbps", note: "Sustained 5G USB-C ceiling. Window scale 7, about an 8 MB local TCP window." },
  { value: "32 KB", note: "Single-shot AOA bulk read buffer, parsed in memory." },
  { value: "0", note: "Wi-Fi networks or Developer Options required." },
  { value: "18d1:2d00", note: "Direct IOKit interface 0 bulk pipe. --adb stays a debug fallback." },
];

export function ConduitChapter() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [band, setBand] = useState(0);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    let handle: ConduitHandle | null = null;
    let dead = false;
    let trigger: { kill: () => void } | null = null;
    const reduced = prefersReducedMotion();
    const phone = window.matchMedia("(max-width: 767px)").matches;
    setCompact(phone);
    if (phone) return;

    void (async () => {
      await ensureSmooth();
      const mod = await import("./conduit-engine");
      if (dead) return;
      handle = mod.mountConduit(canvas, reduced);
      if (reduced) return;
      const gsapMod = await import("gsap");
      const st = await import("gsap/ScrollTrigger");
      const ScrollTrigger = st.ScrollTrigger;
      gsapMod.default.registerPlugin(ScrollTrigger);
      trigger = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: "+=280%",
        pin: true,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          handle?.setProgress(self.progress);
          const next = self.progress < 0.25 ? 0 : self.progress < 0.5 ? 1 : self.progress < 0.75 ? 2 : 3;
          setBand((current) => (current === next ? current : next));
        },
      });
      ScrollTrigger.refresh();
      syncScrollPosition();
    })();

    return () => {
      dead = true;
      trigger?.kill();
      handle?.destroy();
    };
  }, []);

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
    <section id="path" className="scroll-mt-24">
      <div ref={stageRef} className="conduit-stage">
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
    <svg className={on ? "schematic on h-10 w-28" : "schematic h-10 w-28"} viewBox="0 0 120 36" aria-hidden="true">
      <path d="M2 18 H118" fill="none" stroke="var(--copper)" strokeWidth="1.5" />
      <path d="M2 26 H80" fill="none" stroke="var(--sapphire)" strokeWidth="1.5" />
    </svg>
  );
}
