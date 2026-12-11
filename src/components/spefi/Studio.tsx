import { useEffect, useState } from "react";
import { ConduitChapter } from "./conduit-chapter";
import { DownloadMenu } from "./download-menu";
import { ThemeToggle } from "./theme-toggle";
import { HeroStage } from "./hero-stage";
import { Lab } from "./lab";
import { Mark } from "./mark";
import { SourceStudio } from "./source-studio";
import { scrollToSection } from "./smooth";
import { initSound, isMuted, setMuted, playButtonClick } from "@/lib/soundFx";

export function Studio() {
  const [muted, setMutedState] = useState(false);
  const [menu, setMenu] = useState(false);
  const [introState, setIntroState] = useState<"show" | "fade" | "gone">("show");

  useEffect(() => {
    initSound();
    setMutedState(isMuted());

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let fadeTimer = 0;
    let hideTimer = 0;
    if (reduced) {
      setIntroState("gone");
    } else {
      fadeTimer = window.setTimeout(() => setIntroState("fade"), 620);
      hideTimer = window.setTimeout(() => setIntroState("gone"), 960);
    }

    // Align deep links once after the compact layout has hydrated.
    const hash = location.hash;
    let frame = 0;
    if (hash) {
      frame = requestAnimationFrame(() => {
        if (location.hash === hash) document.getElementById(hash.slice(1))?.scrollIntoView();
      });
    }
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) playButtonClick();
  }

  function go(event: { preventDefault: () => void }, href: string) {
    event.preventDefault();
    playButtonClick();
    setMenu(false);
    if (href.startsWith("#")) scrollToSection(href);
  }

  return (
    <div className="min-h-[100svh] bg-void text-ink">
      {introState !== "gone" && (
        <div
          className={`intro-splash fixed inset-0 z-50 flex flex-col items-center justify-center bg-void ${introState === "fade" ? "intro-splash-fade" : ""}`}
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
      )}
      <header className="glass fixed inset-x-0 top-0 z-20 border-b" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:gap-4 sm:px-6 sm:py-3">
          <a href="#top" className="flex min-h-11 shrink-0 items-center gap-2 font-display text-lg tracking-tight text-ink" onClick={(event) => go(event, "#top")}>
            <Mark />
            Spefi
          </a>
          <nav className="hidden items-center gap-1 text-sm text-steel md:flex" aria-label="Sections">
            <a className="min-h-11 px-2 leading-[44px]" href="#path" onClick={(event) => go(event, "#path")}>Path</a>
            <a className="min-h-11 px-2 leading-[44px]" href="#sandbox" onClick={(event) => go(event, "#sandbox")}>Sandbox</a>
            <a className="min-h-11 px-2 leading-[44px]" href="#source" onClick={(event) => go(event, "#source")}>Source</a>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a className="hidden min-h-11 px-3 text-sm leading-[44px] text-steel md:inline" href="/github" target="_blank" rel="noopener noreferrer" onClick={() => playButtonClick()}>GitHub</a>
            <DownloadMenu />
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-sm text-steel md:hidden"
              aria-expanded={menu}
              aria-label={menu ? "Close menu" : "Open menu"}
              onClick={() => {
                playButtonClick();
                setMenu((open) => !open);
              }}
            >
              {menu ? "Close" : "Menu"}
            </button>
          </div>
        </div>
        {menu && (
          <nav className="flex flex-col border-t px-2 py-1 md:hidden" style={{ borderColor: "var(--border-subtle)" }} aria-label="Sections">
            <a className="min-h-11 px-3 leading-[44px] text-steel" href="#path" onClick={(event) => go(event, "#path")}>Path</a>
            <a className="min-h-11 px-3 leading-[44px] text-steel" href="#sandbox" onClick={(event) => go(event, "#sandbox")}>Sandbox</a>
            <a className="min-h-11 px-3 leading-[44px] text-steel" href="#source" onClick={(event) => go(event, "#source")}>Source</a>
            <a className="min-h-11 px-3 leading-[44px] text-steel" href="/github" target="_blank" rel="noopener noreferrer" onClick={() => { playButtonClick(); setMenu(false); }}>GitHub</a>
          </nav>
        )}
      </header>
      <main id="top">
        <HeroStage />
        <ConduitChapter />
        <Lab />
        <SourceStudio />
      </main>
      <footer className="overflow-x-clip px-4 pb-8 pt-16 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t py-6" style={{ borderColor: "var(--border-subtle)" }}>
          <p className="text-sm text-dim">AOA 2.0 · interface 0 · utun · cellular</p>
          <button
            type="button"
            onClick={toggleMute}
            className="text-sm text-dim hover:text-steel"
            aria-label={muted ? "Unmute sounds" : "Mute sounds"}
          >
            {muted ? "Sound off" : "Sound on"}
          </button>
          <p className="text-sm text-dim">
            © 2026{" "}
            <a href="https://github.com/I-amLake" target="_blank" rel="noopener noreferrer" className="text-steel">
              I-amLake
            </a>
            . All rights reserved.
          </p>
        </div>
        <p className="wordmark text-center">Spefi</p>
      </footer>
    </div>
  );
}
