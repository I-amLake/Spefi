"""Rebuild the short, shared Spefi UI earcons. Python standard library only."""
import math
from pathlib import Path
import struct
import wave

RATE = 44100
OUT = Path(__file__).parent / "res" / "raw"
OUT.mkdir(parents=True, exist_ok=True)

# Each note is delay (ms), frequency (Hz), duration (ms), amplitude, triangle mix.
def render(name, *notes):
    frames = [0.] * math.ceil(max(t + n for t, _, n, _, _ in notes) * RATE / 1000)
    for start, freq, duration, level, mix in notes:
        for i in range(int(duration * RATE / 1000)):
            ms = i * 1000 / RATE
            sine = math.sin(math.tau * freq * i / RATE)
            tone = (1-mix)*sine + mix*math.asin(sine)*2/math.pi
            envelope = min(1, ms/min(6, duration/10), (duration-ms)/2) * math.exp(-4*ms/duration)
            frames[int(start*RATE/1000)+i] += tone*envelope*level
    folder = OUT.parents[1] if name == "linked" else OUT
    with wave.open(str(folder / ("fx_"+name+".wav")), "wb") as wav:
        wav.setparams((1, 2, RATE, 0, "NONE", ""))
        wav.writeframes(b"".join(struct.pack("<h", round(32767*x)) for x in frames))

render("tap", (0,980,29,.20,.85))
render("press", (0,720,46,.22,.9), (18,980,32,.13,0))
render("open", (0,340,69,.20,0), (30,520,44,.13,.8))
render("close", (0,480,62,.17,0), (20,280,49,.15,0))
render("on", (0,520,31,.23,.9), (14,780,34,.18,.9))
render("off", (0,480,31,.2,.2), (14,310,38,.18,.1))
render("light", (0,740,137,.14,0), (30,1180,117,.09,0))
render("dark", (0,560,137,.15,0), (24,320,115,.17,0))
render("start", (0,440,150,.12,0), (62,659,165,.11,0))
render("linked", (0,587.33,180,.16,0), (80,880,185,.14,0))
render("stop", (0,659.26,125,.14,0), (60,440,156,.16,0))
render("error", (0,330,94,.14,.7), (25,277.18,109,.09,0))
