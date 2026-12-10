import { useEffect, useRef, useState } from "react";
import { ensureSmooth, prefersNativeScroll, prefersReducedMotion, syncScrollPosition } from "./smooth";
import { themeVars } from "./theme";

const STAGES = [
  { kicker: "01", label: "PLUG IN", mbps: 0, density: 0 },
  { kicker: "02", label: "REQ 51–53", mbps: 24, density: 0.22 },
  { kicker: "03", label: "18D1:2D00", mbps: 96, density: 0.5 },
  { kicker: "04", label: "UTUN LIVE", mbps: 312, density: 1 },
] as const;

const MBPS_STOPS = STAGES.map((item) => item.mbps);
const DENSITY_STOPS = STAGES.map((item) => item.density);

type Pose = {
  glow: number | null;
  lineStart: number;
  lineEnd: number;
  showLine: boolean;
  mbps: number;
  density: number;
  plugged: boolean;
};

function lerpStops(progress: number, stops: number[]) {
  const p = Math.min(1, Math.max(0, progress));
  const last = stops.length - 1;
  const x = p * last;
  const index = Math.min(last - 1, Math.floor(x));
  const t = x - index;
  return stops[index] + (stops[index + 1] - stops[index]) * t;
}

/** Scroll 0 sits inside circle 01. Scroll 1 is swallowed by circle 04. */
function poseAt(progress: number): Pose {
  const p = Math.min(1, Math.max(0, progress));
  const mbps = lerpStops(p, MBPS_STOPS);
  const density = lerpStops(p, DENSITY_STOPS);
  const plugged = p > 0.02;
  if (p >= 0.999) {
    return { glow: 3, lineStart: 1, lineEnd: 1, showLine: false, mbps: 312, density: 1, plugged: true };
  }
  const gaps = 3;
  const local = p * gaps;
  const index = Math.min(gaps - 1, Math.floor(local));
  const u = local - index;
  const left = index / gaps;
  const right = (index + 1) / gaps;
  const hold = 0.18;
  const emergeEnd = 0.58;
  if (u < hold) {
    return { glow: index, lineStart: left, lineEnd: left, showLine: false, mbps, density, plugged };
  }
  if (u < emergeEnd) {
    const t = (u - hold) / (emergeEnd - hold);
    return {
      glow: null,
      lineStart: left,
      lineEnd: left + (right - left) * t,
      showLine: t > 0.04,
      mbps,
      density,
      plugged,
    };
  }
  const t = (u - emergeEnd) / (1 - emergeEnd);
  return {
    glow: index + 1,
    lineStart: left + (right - left) * t,
    lineEnd: right,
    showLine: t < 0.96,
    mbps,
    density,
    plugged,
  };
}

function UsbMark() {
  return (
    <svg viewBox="0 0 54 22" className="mx-2 inline-block h-[0.62em] w-[1.5em] align-[-0.08em]" aria-hidden="true">
      <rect x="1" y="1" width="52" height="20" rx="10" fill="var(--color-well)" stroke="var(--border-strong)" />
      <rect x="8" y="7" width="16" height="8" rx="4" fill="var(--copper)" />
      <rect x="30" y="7" width="16" height="8" rx="4" fill="var(--sapphire)" />
    </svg>
  );
}

export function HeroStage() {
  const [progress, setProgress] = useState(0);
  const [plugged, setPlugged] = useState(false);
  const [scrub, setScrub] = useState(false);
  const [compact, setCompact] = useState(false);
  const busRef = useRef<HTMLCanvasElement>(null);
  const sparkRef = useRef<HTMLCanvasElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ plugged: false, mbps: 0, density: 0 });
  const pose = poseAt(progress);
  const target = plugged ? pose.mbps : 0;
  stateRef.current = {
    plugged,
    mbps: target,
    density: plugged ? pose.density : 0,
  };
  const shown = useLerp(target);

  useEffect(() => {
    const node = busRef.current;
    if (!node) return;
    const context = node.getContext("2d");
    if (!context) return;
    const canvas: HTMLCanvasElement = node;
    const ctx: CanvasRenderingContext2D = context;
    let raf = 0;
    let plug = 0;
    let vel = 0;
    let dragging = false;
    const packets = Array.from({ length: 28 }, (_, i) => ({
      t: i / 28,
      amber: i % 3 === 0,
    }));

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function pointerX(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      return event.clientX - rect.left;
    }

    function onDown(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      const x = pointerX(event);
      const head = 72 + plug * (rect.width - 144);
      if (Math.abs(x - head) < 36) {
        dragging = true;
        canvas.setPointerCapture(event.pointerId);
      }
    }

    function onMove(event: PointerEvent) {
      if (!dragging) return;
      const rect = canvas.getBoundingClientRect();
      const x = pointerX(event);
      plug = Math.min(1, Math.max(0, (x - 72) / Math.max(1, rect.width - 144)));
      vel = 0;
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      setPlugged(plug > 0.62);
    }

    function draw() {
      const parent = canvas.parentElement;
      const w = parent?.clientWidth ?? 320;
      const h = parent?.clientHeight ?? 150;
      const want = stateRef.current.plugged ? 1 : 0;
      if (!dragging) {
        vel += (want - plug) * 0.16;
        vel *= 0.74;
        plug += vel;
      }
      ctx.clearRect(0, 0, w, h);
      const colors = themeVars();
      const y = h * 0.58;
      const left = 36;
      const right = w - 36;
      ctx.fillStyle = colors.panel;
      round(ctx, left - 18, y - 34, 28, 68, 8);
      ctx.fill();
      ctx.strokeStyle = colors.line;
      ctx.stroke();
      ctx.fillStyle = colors.panel;
      round(ctx, right - 10, y - 40, 26, 80, 6);
      ctx.fill();
      ctx.stroke();

      const head = left + 16 + plug * (right - left - 42);
      ctx.strokeStyle = colors.well;
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(left + 8, y);
      ctx.lineTo(head, y);
      ctx.stroke();
      ctx.strokeStyle = colors.copper;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left + 8, y - 3);
      ctx.lineTo(head - 8, y - 3);
      ctx.stroke();
      ctx.strokeStyle = colors.sapphire;
      ctx.beginPath();
      ctx.moveTo(left + 8, y + 3);
      ctx.lineTo(head - 8, y + 3);
      ctx.stroke();

      ctx.fillStyle = colors.well;
      round(ctx, head - 10, y - 12, 22, 24, 8);
      ctx.fill();

      const density = stateRef.current.density;
      const count = Math.round(4 + density * 24);
      if (plug > 0.9) {
        for (let i = 0; i < count; i += 1) {
          const packet = packets[i];
          packet.t += 0.004 + density * 0.012;
          if (packet.t > 1) packet.t -= 1;
          const x = left + 12 + packet.t * (head - left - 24);
          ctx.fillStyle = packet.amber ? colors.copperCore : colors.sapphireCore;
          ctx.beginPath();
          ctx.arc(x, y + (packet.amber ? -3 : 3), 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = colors.dim;
      ctx.font = "11px JetBrains Mono, ui-monospace, monospace";
      ctx.fillText("ANDROID", left - 18, y - 46);
      ctx.fillText("MACBOOK", right - 54, y - 52);
      raf = requestAnimationFrame(draw);
    }

    resize();
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    const node = sparkRef.current;
    if (!node) return;
    const context = node.getContext("2d");
    if (!context) return;
    const canvas: HTMLCanvasElement = node;
    const ctx: CanvasRenderingContext2D = context;
    const samples: number[] = Array.from({ length: 48 }, () => target);
    let raf = 0;
    let acc = 0;
    let last = performance.now();
    function draw(now: number) {
      const dt = now - last;
      last = now;
      acc += dt;
      if (acc > 180) {
        acc = 0;
        samples.shift();
        const live = stateRef.current.mbps;
        const wobble = live === 0 ? 0 : Math.sin(now / 280) * 6;
        samples.push(Math.max(0, live + wobble));
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 160;
      const h = canvas.clientHeight || 42;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.beginPath();
      samples.forEach((value, index) => {
        const x = (index / (samples.length - 1)) * w;
        const y = h - 4 - (value / 360) * (h - 8);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = themeVars().sapphire;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (prefersReducedMotion() || prefersNativeScroll()) {
      setScrub(false);
      setCompact(window.matchMedia("(max-width: 767px)").matches);
      setProgress(1);
      setPlugged(true);
      return;
    }
    let trigger: { kill: () => void; progress: number } | null = null;
    let dead = false;
    const sync = (value: number) => {
      const next = poseAt(value);
      stateRef.current.mbps = next.mbps;
      stateRef.current.density = next.density;
      stateRef.current.plugged = next.plugged;
      setProgress((prev) => (Math.abs(prev - value) < 0.0015 ? prev : value));
      setPlugged((prev) => (prev === next.plugged ? prev : next.plugged));
    };
    void (async () => {
      await ensureSmooth();
      if (dead) return;
      const gsapMod = await import("gsap");
      const st = await import("gsap/ScrollTrigger");
      const ScrollTrigger = st.ScrollTrigger;
      gsapMod.default.registerPlugin(ScrollTrigger);
      trigger = ScrollTrigger.create({
        trigger: track,
        start: "top 88px",
        end: "bottom bottom",
        scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => sync(self.progress),
      });
      ScrollTrigger.refresh();
      syncScrollPosition();
      ScrollTrigger.refresh();
      sync(trigger.progress);
      setScrub(true);
    })();
    return () => {
      dead = true;
      trigger?.kill();
    };
  }, []);

  return (
    <section className="relative px-4 pb-8 pt-24 sm:px-6 sm:pt-28">
      <Mosaic />
      <div className="relative mx-auto max-w-6xl">
        <p className="stamp">Zero Wi-Fi</p>
        <h1 className="reveal hero-title display mt-4 max-w-4xl text-ink">
          300 Mbps 5G
          <span className="mt-2 block">
            over one <UsbMark /> cable.
          </span>
        </h1>
        <p className="reveal mt-6 max-w-xl text-base leading-relaxed text-steel sm:text-lg">
          Direct AOA 2.0 USB-C tethering from Android to MacBook. Zero Wi-Fi needed, zero ADB, zero sleep drops.
        </p>

        <div ref={trackRef} className={scrub && !compact ? "relative mt-14 h-[460vh]" : "relative mt-10 sm:mt-14"}>
          <div className={scrub && !compact ? "sticky top-20" : ""}>
            <div className="grid min-w-0 items-end gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
              <div className="relative min-w-0" role="tablist" aria-label="Connection stages">
                {!compact && (
                <div
                  className="pointer-events-none absolute top-[13px] h-px"
                  style={{ left: 5, width: "calc(75% + 6px)" }}
                  aria-hidden="true"
                >
                  <div className="absolute inset-0" style={{ background: "var(--border-strong)" }} />
                  <div
                    className="absolute -top-px h-0.5 bg-copper"
                    style={{
                      left: `${pose.lineStart * 100}%`,
                      width: pose.showLine ? `${Math.max(0, pose.lineEnd - pose.lineStart) * 100}%` : "0%",
                    }}
                  />
                </div>
                )}
                <div className="relative z-10 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-2">
                  {STAGES.map((item, index) => {
                    const active = pose.glow === index;
                    return (
                      <div key={item.label} role="tab" aria-selected={active} className="relative pt-16 text-left">
                        <span
                          className="absolute left-0 top-2 z-10 size-2.5 rounded-full border transition-colors duration-500"
                          style={{
                            borderColor: active ? "var(--copper)" : "var(--border-strong)",
                            background: active ? "var(--copper)" : "var(--bg-void)",
                          }}
                        />
                        <span className="stamp block">{item.kicker}</span>
                        <span className={`mt-1 block break-words font-mono text-[11px] leading-snug transition-colors duration-500 sm:text-xs ${active ? "text-ink" : "text-dim"}`}>
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <aside className="glass hairline w-full min-w-0 rounded-card p-4">
                <p className="stamp">Throughput</p>
                <p className="display tabular mt-2 text-ink" style={{ fontSize: "clamp(2.6rem, 12vw, 3rem)" }}>
                  {Math.round(shown)}
                  <span className="ml-2 font-mono text-sm font-normal tracking-normal text-steel">Mbps</span>
                </p>
                <div className="mt-3 h-11">
                  <canvas ref={sparkRef} className="spark-canvas h-11 w-full" />
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["WI-FI: OFF", "ADB: OFF", "BUFFER: 32 KB"].map((chip) => (
                    <span key={chip} className="rounded-full border px-2 py-1 font-mono text-[10px] text-steel" style={{ borderColor: "var(--border-default)" }}>
                      {chip}
                    </span>
                  ))}
                </div>
              </aside>
            </div>

            <div className="relative mt-6 h-36 sm:h-40">
              <canvas ref={busRef} className="bus-canvas h-full w-full touch-none" aria-label="Drag the USB-C plug to unplug the simulated cable" />
            </div>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-dim">
              {compact ? "Every stage is live. Drag the plug and the routes drop." : "Scroll lights the next stage. Drag the plug and the routes drop."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Mosaic() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const context = node.getContext("2d");
    if (!context) return;
    const canvas: HTMLCanvasElement = node;
    const ctx: CanvasRenderingContext2D = context;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let start = performance.now();
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function paint(pixel: number) {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      const colors = themeVars();
      if (pixel <= 2) {
        const g = ctx.createLinearGradient(0, 0, w, h);
        if (colors.light) {
          g.addColorStop(0, "#e7e3da");
          g.addColorStop(0.55, "#f2efe9");
          g.addColorStop(1, "#e8e4dc");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "rgba(200,118,10,0.08)";
          ctx.fillRect(w * 0.12, h * 0.22, w * 0.28, 2);
          ctx.fillStyle = "rgba(14,116,144,0.08)";
          ctx.fillRect(w * 0.48, h * 0.58, w * 0.26, 2);
          return;
        }
        g.addColorStop(0, "#070a10");
        g.addColorStop(0.55, "#0a1016");
        g.addColorStop(1, "#101820");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(245,158,11,0.045)";
        ctx.fillRect(w * 0.12, h * 0.22, w * 0.28, 2);
        ctx.fillStyle = "rgba(56,189,248,0.05)";
        ctx.fillRect(w * 0.48, h * 0.58, w * 0.26, 2);
        return;
      }
      const size = pixel;
      for (let y = 0; y < h; y += size) {
        for (let x = 0; x < w; x += size) {
          const nx = x / w;
          const ny = y / h;
          if (colors.light) {
            const v = 236 - ny * 10 - nx * 6;
            ctx.fillStyle = `rgb(${v} ${v - 3} ${v - 10})`;
          } else {
            const v = 8 + ny * 10 + nx * 6;
            ctx.fillStyle = `rgb(${v} ${v + 2} ${v + 8})`;
          }
          ctx.fillRect(x, y, size + 0.5, size + 0.5);
        }
      }
    }
    function tick(now: number) {
      const t = reduced ? 1 : Math.min(1, (now - start) / 900);
      const eased = 1 - Math.pow(1 - t, 3);
      const pixel = t >= 1 ? 1 : Math.max(16, 64 - eased * 48);
      paint(pixel);
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    const onTheme = () => paint(1);
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("spefi-theme", onTheme);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("spefi-theme", onTheme);
    };
  }, []);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}

function useLerp(target: number) {
  const [value, setValue] = useState(target);
  const ref = useRef(target);
  useEffect(() => {
    let raf = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      ref.current = target;
      setValue(target);
      return;
    }
    const tick = () => {
      ref.current += (target - ref.current) * 0.08;
      if (Math.abs(target - ref.current) < 0.4) {
        ref.current = target;
        setValue(target);
        return;
      }
      setValue(ref.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return value;
}

function round(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
