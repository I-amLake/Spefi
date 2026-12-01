let started = false;
let stop: (() => void) | null = null;

export async function ensureSmooth() {
  if (started) return stop;
  if (prefersNativeScroll()) return null;
  started = true;
  const [{ default: Lenis }, gsapMod, stMod] = await Promise.all([
    import("lenis"),
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  const gsap = gsapMod.default;
  const { ScrollTrigger } = stMod;
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({
    lerp: 0.1,
    anchors: true,
    autoRaf: false,
  });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  stop = () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    started = false;
    stop = null;
  };
  return stop;
}

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Phones and coarse pointers keep native scrolling. Lenis fights both. */
export function prefersNativeScroll() {
  return (
    prefersReducedMotion() ||
    window.matchMedia("(max-width: 767px), (hover: none) and (pointer: coarse)").matches
  );
}
