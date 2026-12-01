let ctx: AudioContext | null = null;
let muted = false;
const MUTE_KEY = "spefi-sound-muted";

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function initSound() {
  if (typeof window === "undefined") return;
  muted = localStorage.getItem(MUTE_KEY) === "1";
  const unlock = () => {
    getCtx();
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("touchstart", unlock);
    window.removeEventListener("keydown", unlock);
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("touchstart", unlock, { once: true, passive: true });
  window.addEventListener("keydown", unlock, { once: true });
}

export function isMuted() {
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  localStorage.setItem(MUTE_KEY, value ? "1" : "0");
}

function env(gain: GainNode, start: number, peak: number, attack: number, decay: number) {
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
}

function tone(freq: number, type: OscillatorType, peak: number, attack: number, decay: number, detune = 0) {
  const c = getCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = Math.min(4200, freq * 3.2);
  osc.type = type;
  osc.frequency.value = freq;
  osc.detune.value = detune;
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  const now = c.currentTime;
  env(gain, now, peak, attack, decay);
  osc.start(now);
  osc.stop(now + attack + decay + 0.02);
}

export function playButtonClick() {
  const jitter = 1 + (Math.random() - 0.5) * 0.06;
  tone(980 * jitter, "triangle", 0.055, 0.004, 0.014);
}

export function playPrimaryPress() {
  const jitter = 1 + (Math.random() - 0.5) * 0.04;
  tone(720 * jitter, "triangle", 0.06, 0.005, 0.022);
  setTimeout(() => tone(980 * jitter, "sine", 0.03, 0.003, 0.012), 18);
}

export function playSwitchToggle(isOn: boolean) {
  if (isOn) {
    tone(520, "triangle", 0.05, 0.004, 0.012);
    setTimeout(() => tone(780, "triangle", 0.045, 0.003, 0.014), 14);
  } else {
    tone(480, "sine", 0.045, 0.004, 0.016);
    setTimeout(() => tone(310, "sine", 0.04, 0.004, 0.018), 14);
  }
}

export function playDrawerToggle(isOpen: boolean) {
  if (isOpen) {
    tone(340, "sine", 0.04, 0.006, 0.04);
    setTimeout(() => tone(520, "triangle", 0.025, 0.004, 0.02), 30);
  } else {
    tone(480, "sine", 0.035, 0.005, 0.03);
    setTimeout(() => tone(280, "sine", 0.03, 0.005, 0.028), 20);
  }
}

export function playSelectItem() {
  tone(860, "triangle", 0.04, 0.003, 0.016);
}

export function playGlassThemeToggle(toLight: boolean) {
  if (toLight) {
    tone(740, "sine", 0.045, 0.012, 0.1);
    setTimeout(() => tone(1180, "sine", 0.028, 0.01, 0.09), 30);
  } else {
    tone(560, "sine", 0.04, 0.01, 0.09);
    setTimeout(() => tone(320, "sine", 0.032, 0.012, 0.08), 24);
  }
}

export function playGlassDragTick() {
  tone(1400, "sine", 0.022, 0.002, 0.008);
}
