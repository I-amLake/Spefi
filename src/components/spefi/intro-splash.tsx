import { useEffect, useState } from "react";
import { Mark } from "./mark";

export function IntroSplash() {
  const [introState, setIntroState] = useState<"show" | "fade" | "gone">("show");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setIntroState("gone");
      return;
    }
    const fadeTimer = window.setTimeout(() => setIntroState("fade"), 620);
    const hideTimer = window.setTimeout(() => setIntroState("gone"), 960);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (introState === "gone") return null;

  return (
    <div
      className={`intro-splash pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-void ${introState === "fade" ? "intro-splash-fade" : ""}`}
      style={{ position: "fixed", inset: 0, zIndex: 50, pointerEvents: "none" }}
      aria-hidden="true"
    >
      <div className="flex items-center gap-3">
        <span className="scale-125">
          <Mark />
        </span>
        <span className="font-display text-2xl font-semibold tracking-tight text-ink">Spefi</span>
      </div>
      <p className="stamp mt-3">Direct USB-C 5G</p>
      <div className="mt-5 h-[2px] w-32 overflow-hidden rounded-full bg-well">
        <div className="intro-bar h-full w-full" />
      </div>
    </div>
  );
}
