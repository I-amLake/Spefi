import { useEffect, useState } from "react";
import { ConduitChapter } from "./conduit-chapter";
import { DownloadMenu } from "./download-menu";
import { ThemeToggle } from "./theme-toggle";
import { HeroStage } from "./hero-stage";
import { Lab } from "./lab";
import { Mark } from "./mark";
import { SourceStudio } from "./source-studio";
import { ensureSmooth } from "./smooth";
import { initSound, isMuted, setMuted, playButtonClick } from "@/lib/soundFx";

export function Studio() {
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    initSound();
    setMutedState(isMuted());
    let cancel: (() => void) | null = null;
    void ensureSmooth().then((stop) => {
      cancel = stop;
    });
    return () => cancel?.();
  }, []);

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) playButtonClick();
  }

  return (
    <div className="bg-void text-ink">
      <header className="glass fixed inset-x-0 top-0 z-20 border-b" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <a href="#top" className="flex min-h-11 items-center gap-2 font-display text-lg tracking-tight text-ink">
            <Mark />
            Spefi
          </a>
          <nav className="flex flex-wrap items-center gap-1 text-sm text-steel" aria-label="Sections">
            <a className="min-h-11 px-2 leading-[44px]" href="#path" onClick={() => playButtonClick()}>Path</a>
            <a className="min-h-11 px-2 leading-[44px]" href="#sandbox" onClick={() => playButtonClick()}>Sandbox</a>
            <a className="min-h-11 px-2 leading-[44px]" href="#source" onClick={() => playButtonClick()}>Source</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a className="min-h-11 px-3 text-sm leading-[44px] text-steel" href="/github" target="_blank" rel="noopener noreferrer" onClick={() => playButtonClick()}>GitHub</a>
            <DownloadMenu />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main id="top">
        <HeroStage />
        <ConduitChapter />
        <Lab />
        <SourceStudio />
      </main>
      <footer className="overflow-hidden px-4 pb-8 pt-16 sm:px-6">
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
