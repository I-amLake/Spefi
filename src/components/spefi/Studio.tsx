import { useEffect, useState } from "react";
import { ConduitChapter } from "./conduit-chapter";
import { DownloadMenu } from "./download-menu";
import { ThemeToggle } from "./theme-toggle";
import { HeroStage } from "./hero-stage";
import { IntroSplash } from "./intro-splash";
import { Lab } from "./lab";
import { Mark } from "./mark";
import { SetupGuide } from "./setup-guide";
import { SourceStudio } from "./source-studio";
import { scrollToSection } from "./smooth";
import { initSound, isMuted, setMuted, playButtonClick } from "@/lib/soundFx";

export function Studio() {
  const [muted, setMutedState] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    initSound();
    setMutedState(isMuted());

    // Align deep links once after the compact layout has hydrated.
    const hash = location.hash;
    let frame = 0;
    if (hash) {
      frame = requestAnimationFrame(() => {
        if (location.hash === hash) document.getElementById(hash.slice(1))?.scrollIntoView();
      });
    }
    return () => {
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
      <IntroSplash />
      <header className="glass fixed inset-x-0 top-0 z-20 border-b" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="mx-auto flex max-w-6xl items-center gap-1.5 px-3 py-2 sm:gap-4 sm:px-6 sm:py-3">
          <a href="#top" className="flex min-h-11 shrink-0 items-center gap-1.5 font-display sm:gap-2 text-lg tracking-tight text-ink" onClick={(event) => go(event, "#top")}>
            <Mark />
            Spefi
          </a>
          <nav className="hidden items-center gap-1 text-sm text-steel md:flex" aria-label="Sections">
            <a className="min-h-11 px-2 leading-[44px]" href="#setup" onClick={(event) => go(event, "#setup")}>Setup</a>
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
          <nav className="flex flex-col border-t bg-panel px-2 py-1 shadow-lg md:hidden" style={{ borderColor: "var(--border-subtle)" }} aria-label="Sections">
            <a className="min-h-11 px-3 leading-[44px] text-steel" href="#setup" onClick={(event) => go(event, "#setup")}>Setup</a>
            <a className="min-h-11 px-3 leading-[44px] text-steel" href="#path" onClick={(event) => go(event, "#path")}>Path</a>
            <a className="min-h-11 px-3 leading-[44px] text-steel" href="#sandbox" onClick={(event) => go(event, "#sandbox")}>Sandbox</a>
            <a className="min-h-11 px-3 leading-[44px] text-steel" href="#source" onClick={(event) => go(event, "#source")}>Source</a>
            <a className="min-h-11 px-3 leading-[44px] text-steel" href="/github" target="_blank" rel="noopener noreferrer" onClick={() => { playButtonClick(); setMenu(false); }}>GitHub</a>
          </nav>
        )}
      </header>
      <main id="top">
        <HeroStage />
        <SetupGuide />
        <ConduitChapter />
        <Lab />
        <SourceStudio />
      </main>
      <footer className="overflow-x-clip px-4 pb-8 pt-16 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 border-t py-6 text-center sm:flex-row sm:gap-4" style={{ borderColor: "var(--border-subtle)" }}>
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
        <p className="wordmark pb-[0.14em] text-center">Spefi</p>
      </footer>
    </div>
  );
}
