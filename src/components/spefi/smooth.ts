import { useSyncExternalStore } from "react";

const compactQuery = "(max-width: 767px), (hover: none) and (pointer: coarse), (prefers-reduced-motion: reduce)";

function subscribe(listener: () => void) {
  const query = window.matchMedia(compactQuery);
  if (typeof query.addEventListener === "function") {
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }
  // Safari < 14 fallback
  query.addListener(listener);
  return () => query.removeListener(listener);
}

export function useCompactChapters() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(compactQuery).matches, () => false);
}

// CSS owns the sticky layout. Measure the track in its normal document position,
// even when its child is stuck at the top of the viewport.
export function trackProgress(track: HTMLElement, start: number, update: (value: number) => void) {
  const measure = () => {
    const rect = track.getBoundingClientRect();
    const distance = Math.max(1, rect.height - window.innerHeight + start);
    update(Math.min(1, Math.max(0, (start - rect.top) / distance)));
  };
  const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
  observer?.observe(document.body);
  window.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("resize", measure);
  measure();
  return () => {
    observer?.disconnect();
    window.removeEventListener("scroll", measure);
    window.removeEventListener("resize", measure);
  };
}

export function scrollToSection(hash: string) {
  const node = document.getElementById(hash.slice(1));
  if (!node) return;
  const next = location.pathname + location.search + (hash === "#top" ? "" : hash);
  if (next !== location.pathname + location.search + location.hash) history.pushState(null, "", next);
  node.scrollIntoView({ behavior: window.matchMedia(compactQuery).matches ? "auto" : "smooth" });
}
