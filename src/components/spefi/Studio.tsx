import { useEffect } from "react";
import { ConduitChapter } from "./conduit-chapter";
import { HeroStage } from "./hero-stage";
import { Lab } from "./lab";
import { SourceStudio } from "./source-studio";
import { ensureSmooth } from "./smooth";

export function Studio() {
  useEffect(() => {
    let cancel: (() => void) | null = null;
    void ensureSmooth().then((stop) => {
      cancel = stop;
    });
    return () => cancel?.();
  }, []);

  return (
    <div className="bg-void text-ink">
      <header className="glass fixed inset-x-0 top-0 z-20 border-b" style={{ borderColor: "rgba(240,244,250,0.08)" }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <a href="#top" className="flex min-h-11 items-center gap-2 font-display text-lg tracking-tight text-ink">
            <svg viewBox="0 0 32 32" className="size-6" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="#11151D" />
              <rect x="4" y="11" width="24" height="10" rx="5" fill="#252C38" />
              <rect x="8" y="14" width="7" height="4" rx="2" fill="#F59E0B" />
              <rect x="17" y="14" width="7" height="4" rx="2" fill="#38BDF8" />
            </svg>
            Spefi
          </a>
          <nav className="flex flex-wrap items-center gap-1 text-sm text-steel" aria-label="Sections">
            <a className="min-h-11 px-2 leading-[44px]" href="#path">Path</a>
            <a className="min-h-11 px-2 leading-[44px]" href="#sandbox">Sandbox</a>
            <a className="min-h-11 px-2 leading-[44px]" href="#source">Source</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a className="min-h-11 px-3 text-sm leading-[44px] text-steel" href="#build">Build Guide</a>
            <a href="/spefi-native.zip" download className="inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-semibold text-void">
              Download Zip
            </a>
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
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t py-6" style={{ borderColor: "rgba(240,244,250,0.08)" }}>
          <p className="text-sm text-dim">AOA 2.0 · interface 0 · utun · cellular</p>
          <a href="/spefi-native.zip" download className="inline-flex min-h-11 items-center rounded-full border px-4 text-sm text-ink" style={{ borderColor: "rgba(240,244,250,0.2)" }}>
            Download spefi-native.zip
          </a>
        </div>
        <p className="wordmark text-center">Spefi</p>
      </footer>
    </div>
  );
}
