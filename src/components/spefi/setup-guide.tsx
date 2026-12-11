import { useState } from "react";

const macCommands = "xattr -dr com.apple.quarantine /Applications/Spefi.app\nopen /Applications/Spefi.app";

export function SetupGuide() {
  const [copyStatus, setCopyStatus] = useState("Copy");

  async function copyCommands() {
    try {
      await navigator.clipboard.writeText(macCommands);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Select and copy the commands");
    }
  }

  return (
    <section id="setup" className="scroll-mt-24 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="stamp">First launch</p>
        <h2 className="display mt-3 max-w-3xl text-4xl text-ink sm:text-5xl">First time installing? Start here.</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-steel sm:text-base">
          macOS will warn that Spefi is from an unidentified developer. Android may warn that the APK is not from the Play Store. Both are expected. Neither means the file is broken.
        </p>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <article className="min-w-0 rounded-card border bg-panel p-5 sm:p-6" style={{ borderColor: "var(--border-subtle)" }}>
            <p className="stamp">macOS</p>
            <h3 className="mt-3 font-display text-2xl text-ink">If macOS says Spefi cannot be opened</h3>
            <ol className="mt-4 flex flex-col gap-2 text-sm leading-relaxed text-steel">
              <li>1. Click Done. Do not click Move to Bin.</li>
              <li>2. Open System Settings, then Privacy & Security.</li>
              <li>3. Scroll to Security and click Open Anyway next to Spefi.</li>
              <li>4. Enter your Mac password and confirm Open. The icon stays in the menu bar.</li>
            </ol>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-dim">Or clear the download flag</p>
            <div className="mt-2 rounded-inner border border-[var(--border-subtle)] bg-well px-3 py-2.5">
              <div className="flex justify-end">
                <button type="button" onClick={copyCommands} className="min-h-11 rounded-inner px-3 text-xs text-ink">
                  <span aria-live="polite">{copyStatus}</span>
                </button>
              </div>
              <pre tabIndex={0} aria-label="macOS Terminal commands" className="overflow-x-auto font-mono text-xs leading-6 text-sapphire">{macCommands}</pre>
            </div>
          </article>
          <article className="min-w-0 rounded-card border bg-panel p-5 sm:p-6" style={{ borderColor: "var(--border-subtle)" }}>
            <p className="stamp">Android</p>
            <h3 className="mt-3 font-display text-2xl text-ink">Install the APK, then allow the cable</h3>
            <ol className="mt-4 flex flex-col gap-2 text-sm leading-relaxed text-steel">
              <li>1. Download Spefi.apk and open it. Allow installs from your browser if Android asks.</li>
              <li>2. If Play Protect says the app is harmful, tap More details, then Install anyway. The APK is self-signed and open source, not on Google Play.</li>
              <li>3. Open Spefi once, accept notifications, and plug in the USB-C cable.</li>
              <li>4. When Android asks which app should handle the accessory, choose Spefi and tick “Always open”.</li>
            </ol>
            <p className="mt-4 text-sm leading-relaxed text-steel">
              On Xiaomi, Oppo, Vivo, and Samsung, also set battery to unrestricted and allow autostart, or the phone can stop the tether while the screen is locked.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
