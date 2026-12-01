import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { applyTheme, readStoredTheme, type ThemeName } from "./theme";
import { playGlassThemeToggle, playGlassDragTick } from "@/lib/soundFx";

const TRACK = 60;
const KNOB = 24;
const PAD = 3;
const TRAVEL = TRACK - KNOB - PAD * 2;

type Cell = [number, number];

const MOON: Cell[] = [
  [2, 0], [3, 0],
  [1, 1], [2, 1], [3, 1],
  [0, 2], [1, 2], [2, 2],
  [0, 3], [1, 3], [2, 3],
  [0, 4], [1, 4], [2, 4],
  [1, 5], [2, 5], [3, 5],
  [2, 6], [3, 6],
];

const SUN: Cell[] = [
  [2, 0], [4, 0],
  [3, 1],
  [0, 2], [2, 2], [3, 2], [4, 2], [6, 2],
  [1, 3], [2, 3], [3, 3], [4, 3], [5, 3],
  [0, 4], [2, 4], [3, 4], [4, 4], [6, 4],
  [3, 5],
  [2, 6], [4, 6],
];

type Dot = { a: Cell; b: Cell; fade: "stay" | "out" | "in"; stagger: number };

function buildDots(): Dot[] {
  const pairs: { i: number; j: number; d: number }[] = [];
  MOON.forEach((a, i) => {
    SUN.forEach((b, j) => {
      pairs.push({ i, j, d: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 });
    });
  });
  pairs.sort((p, q) => p.d - q.d);
  const usedA = new Set<number>();
  const usedB = new Set<number>();
  const dots: Dot[] = [];
  for (const pair of pairs) {
    if (usedA.has(pair.i) || usedB.has(pair.j)) continue;
    usedA.add(pair.i);
    usedB.add(pair.j);
    const a = MOON[pair.i];
    dots.push({ a, b: SUN[pair.j], fade: "stay", stagger: (a[0] + a[1]) / 14 });
  }
  MOON.forEach((a, i) => {
    if (!usedA.has(i)) dots.push({ a, b: a, fade: "out", stagger: (a[0] + a[1]) / 14 });
  });
  SUN.forEach((b, j) => {
    if (!usedB.has(j)) dots.push({ a: b, b, fade: "in", stagger: (b[0] + b[1]) / 14 });
  });
  return dots;
}

const DOTS = buildDots();

function smooth(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function mix(from: number, to: number, t: number) {
  return Math.round(from + (to - from) * t);
}

function drawPixels(ctx: CanvasRenderingContext2D, progress: number) {
  ctx.clearRect(0, 0, 24, 24);
  const cell = 2;
  const gap = 1;
  const span = 7 * cell + 6 * gap;
  const origin = (24 - span) / 2;
  for (const dot of DOTS) {
    const local = smooth((progress - dot.stagger * 0.22) / 0.78);
    const x = dot.a[0] + (dot.b[0] - dot.a[0]) * local;
    const y = dot.a[1] + (dot.b[1] - dot.a[1]) * local;
    let alpha = 1;
    if (dot.fade === "out") alpha = 1 - local;
    if (dot.fade === "in") alpha = local;
    if (alpha <= 0.02) continue;
    ctx.fillStyle = `rgba(${mix(197, 200, local)} ${mix(214, 118, local)} ${mix(228, 10, local)} / ${alpha})`;
    ctx.fillRect(origin + x * (cell + gap), origin + y * (cell + gap), cell, cell);
  }
}

export function ThemeBoot() {
  useLayoutEffect(() => {
    applyTheme(readStoredTheme());
  }, []);
  return null;
}

export function ThemeToggle() {
  const reduce = useRef(false);
  const trackRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbitRef = useRef<HTMLSpanElement>(null);
  const tRef = useRef(0);
  const drag = useRef(false);
  const moved = useRef(false);
  const fromPointer = useRef(false);
  const hoverShift = useRef(0);
  const springRaf = useRef(0);
  const [t, setT] = useState(0);

  useLayoutEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stored = readStoredTheme();
    applyTheme(stored);
    const next = stored === "light" ? 1 : 0;
    tRef.current = next;
    setT(next);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = 24 * dpr;
    canvas.height = 24 * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPixels(context, t);
  }, [t]);

  useEffect(() => {
    let raf = 0;
    const started = performance.now();
    const loop = (now: number) => {
      const drift = reduce.current ? 0 : ((now - started) / 8000) * 360;
      const angle = tRef.current * 280 + drift + hoverShift.current;
      if (orbitRef.current) orbitRef.current.style.transform = `rotate(${angle}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  function publish(value: number) {
    const next = Math.min(1.12, Math.max(-0.12, value));
    tRef.current = next;
    setT(next);
    const theme: ThemeName = next >= 0.5 ? "light" : "dark";
    if (document.documentElement.dataset.theme !== theme) applyTheme(theme);
  }

  function stopSpring() {
    if (springRaf.current) cancelAnimationFrame(springRaf.current);
    springRaf.current = 0;
  }

  function springTo(dest: number) {
    stopSpring();
    if (reduce.current) {
      publish(dest);
      tRef.current = dest;
      setT(dest);
      applyTheme(dest >= 0.5 ? "light" : "dark");
      return;
    }
    let x = tRef.current;
    let velocity = 0;
    const step = () => {
      velocity += (dest - x) * 0.2;
      velocity *= 0.7;
      x += velocity;
      if (Math.abs(dest - x) < 0.004 && Math.abs(velocity) < 0.004) {
        tRef.current = dest;
        setT(dest);
        applyTheme(dest >= 0.5 ? "light" : "dark");
        return;
      }
      publish(x);
      springRaf.current = requestAnimationFrame(step);
    };
    springRaf.current = requestAnimationFrame(step);
  }

  function tFromPointer(event: React.PointerEvent) {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return tRef.current;
    const travel = rect.width - KNOB - PAD * 2;
    const x = event.clientX - rect.left - PAD - KNOB / 2;
    return Math.min(1, Math.max(0, x / Math.max(1, travel)));
  }

  return (
    <button
      ref={trackRef}
      type="button"
      role="switch"
      aria-checked={t >= 0.5}
      aria-label="Toggle color theme"
      className="glass-toggle"
      onPointerDown={(event) => {
        stopSpring();
        drag.current = true;
        moved.current = false;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const rect = trackRef.current?.getBoundingClientRect();
        if (rect) hoverShift.current = ((event.clientX - rect.left) / rect.width - 0.5) * 36;
        if (!drag.current) return;
        const next = tFromPointer(event);
        if (Math.abs(next - tRef.current) > 0.02) moved.current = true;
        const crossed = (tRef.current < 0.5 && next >= 0.5) || (tRef.current >= 0.5 && next < 0.5);
        if (crossed) playGlassDragTick();
        publish(next);
      }}
      onPointerUp={() => {
        if (!drag.current) return;
        drag.current = false;
        fromPointer.current = true;
        const dest = !moved.current ? (tRef.current >= 0.5 ? 0 : 1) : tRef.current >= 0.5 ? 1 : 0;
        springTo(dest);
        playGlassThemeToggle(dest >= 0.5);
      }}
      onPointerCancel={() => {
        drag.current = false;
        springTo(tRef.current >= 0.5 ? 1 : 0);
      }}
      onClick={() => {
        if (fromPointer.current) {
          fromPointer.current = false;
          return;
        }
        const dest = tRef.current >= 0.5 ? 0 : 1;
        springTo(dest);
        playGlassThemeToggle(dest >= 0.5);
      }}
    >
      <span className="glass-knob" style={{ transform: `translateX(${Math.min(TRAVEL + 1.5, Math.max(-1, t * TRAVEL))}px)` }}>
        <span
          ref={orbitRef}
          className="glass-orbit"
          style={{ ["--sheen" as string]: t >= 0.5 ? "rgba(232,163,48,0.95)" : "rgba(125,211,252,0.95)" }}
        />
        <canvas ref={canvasRef} width={24} height={24} aria-hidden="true" />
      </span>
    </button>
  );
}
