let started = false;
let stop: (() => void) | null = null;

type LenisLike = {
  resize: () => void;
  scrollTo: (
    target: string | number | Element,
    opts?: { immediate?: boolean; force?: boolean; duration?: number },
  ) => void;
};

let lenisRef: LenisLike | null = null;

export async function ensureSmooth() {
  if (started) return stop;
  if (prefersNativeScroll()) return null;
  started = true;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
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
    wheelMultiplier: 1,
    anchors: false,
    autoRaf: false,
    stopInertiaOnNavigate: true,
  });
  lenisRef = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  stop = () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
    lenisRef = null;
    started = false;
    stop = null;
  };
  requestAnimationFrame(() => syncScrollPosition());
  return stop;
}

/** Re-sync Lenis after pin spacers land so a hash reload cannot leave it catching up. */
export function syncScrollPosition() {
  const lenis = lenisRef;
  if (!lenis) return;
  lenis.resize();
  const hash = window.location.hash;
  if (hash.length > 1 && document.querySelector(hash)) {
    lenis.scrollTo(hash, { immediate: true, force: true });
  } else {
    lenis.scrollTo(window.scrollY, { immediate: true, force: true });
  }
}

/** One smooth scroll. Does not let the browser hash jump run as well. */
export function scrollToSection(hash: string) {
  const id = hash.startsWith("#") ? hash : `#${hash}`;
  const node = document.querySelector(id);
  if (!node) return;
  if (lenisRef) lenisRef.scrollTo(node, { duration: 1.05, force: true });
  else node.scrollIntoView({ behavior: "auto", block: "start" });
  const next = id === "#top" ? `${location.pathname}${location.search}` : `${location.pathname}${location.search}${id}`;
  history.pushState(null, "", next);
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
