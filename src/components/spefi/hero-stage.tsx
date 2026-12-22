import { useEffect, useRef, useState } from "react";
import { trackProgress, useCompactChapters } from "./smooth";
import { playButtonClick } from "@/lib/soundFx";
import { themeVars } from "./theme";

const STAGES = [
  { kicker: "01", label: "Plug in", mbps: 0, density: 0 },
  { kicker: "02", label: "AOA check", mbps: 24, density: 0.22 },
  { kicker: "03", label: "USB mode", mbps: 96, density: 0.5 },
  { kicker: "04", label: "Online", mbps: 312, density: 1 },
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
    <svg width={54} height={22} viewBox="0 0 54 22" className="mx-2 inline-block h-[0.62em] w-[1.5em] align-[-0.08em]" aria-hidden="true">
      <rect x="1" y="1" width="52" height="20" rx="10" fill="var(--color-well)" stroke="var(--border-strong)" />
      <rect x="8" y="7" width="16" height="8" rx="4" fill="var(--copper)" />
      <rect x="30" y="7" width="16" height="8" rx="4" fill="var(--sapphire)" />
    </svg>
  );
}

export function HeroStage() {
  const [progress, setProgress] = useState(0);
  const [plugged, setPlugged] = useState(false);
  const compact = useCompactChapters();
  const busRef = useRef<HTMLCanvasElement>(null);
  const refreshBus = useRef<(() => void) | null>(null);
  const refreshSpark = useRef<(() => void) | null>(null);
  const sparkRef = useRef<HTMLCanvasElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ plugged: false, mbps: 0, density: 0 });
  const pose = poseAt(progress);
  const mobileStage = Math.round(progress * (STAGES.length - 1));

  function selectStage(index: number) {
    playButtonClick();
    setProgress(index / (STAGES.length - 1));
    setPlugged(index > 0);
  }

  function toggleCable() {
    playButtonClick();
    if (!plugged && mobileStage === 0) setProgress(1 / (STAGES.length - 1));
    setPlugged(!plugged);
  }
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
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = typeof IntersectionObserver === "undefined";
    function schedule() {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw);
    }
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
      const width = Math.max(1, Math.floor(w * dpr));
      const height = Math.max(1, Math.floor(h * dpr));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      schedule();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function deviceScale(width: number) {
      return width < 420 ? Math.max(0.75, width / 420) : 1;
    }

    function pointerX(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      return (event.clientX - rect.left) / deviceScale(rect.width);
    }

    function onDown(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      const x = pointerX(event);
      const left = 42;
      const right = rect.width / deviceScale(rect.width) - 78;
      const head = left + 26 + plug * Math.max(40, right - left - 30);
      if (Math.abs(x - head) < 40) {
        dragging = true;
        try {
          canvas.setPointerCapture(event.pointerId);
        } catch {
          // Safari can throw on synthetic/touch pointer capture; safe to ignore.
        }
      }
    }

    function onMove(event: PointerEvent) {
      if (!dragging) return;
      const rect = canvas.getBoundingClientRect();
      const x = pointerX(event);
      const left = 42;
      const right = rect.width / deviceScale(rect.width) - 78;
      plug = Math.min(1, Math.max(0, (x - (left + 26)) / Math.max(40, right - left - 30)));
      vel = 0;
      schedule();
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      schedule();
      const connected = plug > 0.62;
      if (connected && compact) {
        setProgress((current) => current === 0 ? 1 / (STAGES.length - 1) : current);
      }
      setPlugged(connected);
    }

    function onCancel() {
      dragging = false;
      schedule();
    }

    function draw() {
      raf = 0;
      if (!visible || document.hidden) return;
      const parent = canvas.parentElement;
      const width = parent?.clientWidth ?? 320;
      const scale = deviceScale(width);
      const w = width / scale;
      const h = parent?.clientHeight ?? 150;
      const want = stateRef.current.plugged ? 1 : 0;
      if (!dragging && motion.matches) {
        plug = want;
        vel = 0;
      } else if (!dragging) {
        vel += (want - plug) * 0.16;
        vel *= 0.74;
        plug += vel;
      }
      ctx.clearRect(0, 0, width, h);
      ctx.save();
      ctx.translate(0, h * 0.6 * (1 - scale));
      ctx.scale(scale, scale);
      const colors = themeVars();
      const y = h * 0.6;
      const left = 42;
      const right = w - 78;
      const isLive = plug > 0.85;

      // Android phone icon (left): chassis, side buttons, OLED screen, punch-hole camera, gesture pill, USB-C port
      const phX = left - 26;
      const phY = y - 36;
      const phW = 40;
      const phH = 72;
      ctx.lineWidth = 1.25;
      ctx.fillStyle = colors.panel;
      ctx.strokeStyle = colors.line;
      round(ctx, phX, phY, phW, phH, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = colors.line;
      round(ctx, phX - 2, phY + 14, 2, 10, 1);
      ctx.fill();
      round(ctx, phX - 2, phY + 28, 2, 7, 1);
      ctx.fill();
      ctx.fillStyle = colors.well;
      round(ctx, phX + 3.5, phY + 4.5, phW - 7, phH - 9, 6);
      ctx.fill();
      if (isLive) {
        ctx.fillStyle = colors.copper;
        ctx.globalAlpha = 0.22;
        round(ctx, phX + 6, phY + 18, phW - 12, 14, 3);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = colors.dim;
      ctx.beginPath();
      ctx.arc(phX + phW / 2, phY + 9, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colors.dim;
      round(ctx, phX + phW / 2 - 7, phY + phH - 8.5, 14, 2, 1);
      ctx.fill();
      ctx.fillStyle = colors.dim;
      round(ctx, phX + phW - 1, y - 5, 3, 10, 1.5);
      ctx.fill();

      // MacBook icon (right): open display lid with camera notch + tapered aluminum base deck + USB-C port
      const mbX = right + 2;
      const mbW = 66;
      const screenH = 44;
      const screenY = y - 34;
      ctx.fillStyle = colors.panel;
      ctx.strokeStyle = colors.line;
      round(ctx, mbX + 4, screenY, mbW - 8, screenH, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = colors.well;
      round(ctx, mbX + 7, screenY + 3, mbW - 14, screenH - 7, 3.5);
      ctx.fill();
      if (isLive) {
        ctx.fillStyle = colors.sapphire;
        ctx.globalAlpha = 0.2;
        round(ctx, mbX + 10, screenY + 11, mbW - 20, screenH - 20, 2.5);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = colors.panel;
      round(ctx, mbX + mbW / 2 - 6, screenY + 2.5, 12, 4, 1.5);
      ctx.fill();
      const baseY = screenY + screenH - 1;
      ctx.fillStyle = colors.panel;
      ctx.strokeStyle = colors.line;
      round(ctx, mbX - 4, baseY, mbW + 8, 8, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = colors.dim;
      round(ctx, mbX + mbW / 2 - 7, baseY + 1.5, 14, 2, 1);
      ctx.fill();
      ctx.fillStyle = colors.dim;
      round(ctx, mbX - 5, y - 5, 3, 10, 1.5);
      ctx.fill();

      const cableStart = phX + phW + 2;
      const head = cableStart + 10 + plug * Math.max(40, mbX - 6 - (cableStart + 10));
      ctx.strokeStyle = colors.well;
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cableStart, y);
      ctx.lineTo(head, y);
      ctx.stroke();
      ctx.strokeStyle = colors.copper;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cableStart, y - 3);
      ctx.lineTo(head - 8, y - 3);
      ctx.stroke();
      ctx.strokeStyle = colors.sapphire;
      ctx.beginPath();
      ctx.moveTo(cableStart, y + 3);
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
          if (!motion.matches) packet.t += 0.004 + density * 0.012;
          if (packet.t > 1) packet.t -= 1;
          const x = cableStart + 4 + packet.t * Math.max(10, head - cableStart - 16);
          ctx.fillStyle = packet.amber ? colors.copperCore : colors.sapphireCore;
          ctx.beginPath();
          ctx.arc(x, y + (packet.amber ? -3 : 3), 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = colors.dim;
      ctx.font = "11px JetBrains Mono, ui-monospace, monospace";
      ctx.fillText("ANDROID", phX - 2, phY - 10);
      ctx.fillText("MACBOOK", Math.min(mbX + 4, w - ctx.measureText("MACBOOK").width - 8), screenY - 10);
      ctx.restore();
      if (!motion.matches && (plug > 0.9 || (!dragging && (Math.abs(want - plug) > 0.001 || Math.abs(vel) > 0.001)))) {
        schedule();
      }
    }

    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer?.observe(canvas);
    refreshBus.current = schedule;
    motion.addListener(schedule);
    window.addEventListener("spefi-theme", schedule);
    document.addEventListener("visibilitychange", schedule);
    resize();
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onCancel);
    window.addEventListener("resize", resize);
    return () => {
      visible = false;
      refreshBus.current = null;
      observer?.disconnect();
      motion.removeListener(schedule);
      window.removeEventListener("spefi-theme", schedule);
      document.removeEventListener("visibilitychange", schedule);
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("resize", resize);
    };
  }, [compact]);

  useEffect(() => {
    const node = sparkRef.current;
    if (!node) return;
    const context = node.getContext("2d");
    if (!context) return;
    const canvas: HTMLCanvasElement = node;
    const ctx: CanvasRenderingContext2D = context;
    const samples = Array<number>(48).fill(stateRef.current.mbps);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = typeof IntersectionObserver === "undefined";
    let timer: number | undefined;
    function draw() {
      if (!visible || document.hidden) return;
      if (motion.matches) samples.fill(stateRef.current.mbps);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 160;
      const h = canvas.clientHeight || 42;
      const width = Math.floor(w * dpr);
      const height = Math.floor(h * dpr);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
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
    }
    function sample() {
      const live = stateRef.current.mbps;
      const value = live === 0 ? 0 : Math.max(0, live + Math.sin(performance.now() / 280) * 6);
      if (samples.every((v) => v === value)) return;
      samples.shift();
      samples.push(value);
      draw();
    }
    function sync() {
      window.clearInterval(timer);
      if (!visible || document.hidden) return;
      draw();
      if (!motion.matches) timer = window.setInterval(sample, 180);
    }
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(draw);
    observer?.observe(canvas);
    resize?.observe(canvas);
    window.addEventListener("resize", draw);
    window.addEventListener("spefi-theme", draw);
    document.addEventListener("visibilitychange", sync);
    motion.addListener(sync);
    refreshSpark.current = () => { if (motion.matches) draw(); };
    sync();
    return () => {
      visible = false;
      refreshSpark.current = null;
      window.clearInterval(timer);
      observer?.disconnect();
      resize?.disconnect();
      window.removeEventListener("resize", draw);
      window.removeEventListener("spefi-theme", draw);
      document.removeEventListener("visibilitychange", sync);
      motion.removeListener(sync);
    };
  }, []);

  useEffect(() => {
    refreshSpark.current?.();
    refreshBus.current?.();
  }, [target, plugged]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (compact) return;
    const sync = (value: number) => {
      const next = poseAt(value);
      stateRef.current.mbps = next.mbps;
      stateRef.current.density = next.density;
      stateRef.current.plugged = next.plugged;
      setProgress((prev) => (Math.abs(prev - value) < 0.0015 ? prev : value));
      setPlugged((prev) => (prev === next.plugged ? prev : next.plugged));
    };
    return trackProgress(track, 88, sync);
  }, [compact]);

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
          Direct 5G from your Android phone to your Mac, over one USB-C cable. No hotspot, no Wi-Fi, and no Developer Options. AOA 2.0 is the direct USB mode that makes that possible.
        </p>

        <div ref={trackRef} className="hero-track relative mt-10 sm:mt-14">
          <div>
            <div className="grid min-w-0 items-end gap-4 sm:gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
              {compact ? (
                <div className="min-w-0" role="group" aria-label="Connection stages">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {STAGES.map((item, index) => {
                      const active = mobileStage === index;
                      return (
                        <button
                          key={item.label}
                          type="button"
                          aria-pressed={active}
                          onClick={() => selectStage(index)}
                          className={`flex min-h-11 items-center gap-2 rounded-full border px-3 text-left text-xs ${active ? "border-copper bg-well text-ink" : "border-[var(--border-subtle)] bg-panel text-steel"}`}
                        >
                          <span className="font-mono text-copper" aria-hidden="true">{item.kicker}</span>
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-well" aria-hidden="true">
                    <div className="h-full rounded-full bg-copper transition-[width] motion-reduce:transition-none" style={{ width: `${(mobileStage + 1) / STAGES.length * 100}%` }} />
                  </div>
                </div>
              ) : (
                <div className="relative min-w-0" role="tablist" aria-label="Connection stages">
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
              )}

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
                  {["Wi-Fi off", "No Dev Options", "IPv4 + IPv6"].map((chip) => (
                    <span key={chip} className="rounded-full border px-2 py-1 font-mono text-[10px] text-steel" style={{ borderColor: "var(--border-default)" }}>
                      {chip}
                    </span>
                  ))}
                </div>
              </aside>
            </div>

            <div className="relative mt-6 h-36 sm:h-40">
              <canvas ref={busRef} className={`bus-canvas h-full w-full ${compact ? "touch-pan-y" : "touch-none"}`} aria-label="Simulated USB-C link between an Android phone and a MacBook" />
            </div>
            {compact ? (
              <button type="button" onClick={toggleCable} className="mt-3 min-h-11 rounded-full border border-[var(--border-default)] bg-panel px-4 text-sm text-ink">
                {plugged ? "Unplug USB-C" : "Plug in USB-C"}
              </button>
            ) : (
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-dim">
                Scroll lights the next stage. Drag the plug and the connection drops.
              </p>
            )}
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
      const width = Math.floor(w * dpr);
      const height = Math.floor(h * dpr);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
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
    const onResize = () => { resize(); paint(1); };
    resize();
    window.addEventListener("resize", onResize);
    window.addEventListener("spefi-theme", onTheme);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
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
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, radius);
    return;
  }
  // Safari < 15.4 fallback
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
