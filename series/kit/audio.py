"""Generic music bed + SFX for the Hekayat series.

Duration comes from the voiceover itself (nothing is retimed). Mood comes from
work/meta.json (tense | wonder | warm | dark). Writes music.wav and sfx.wav at
48 kHz mono; mix.py sets the final levels.
"""
import json, os, subprocess, sys, wave

import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip()
    return float(out)


def read_json(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


VOICE = os.path.join(HERE, "voice.wav")
DUR = probe(VOICE)
N = int(round(DUR * SR))
rng = np.random.default_rng(11)
t_all = np.arange(N) / SR

META = read_json(os.path.join(HERE, "work", "meta.json"), {})
PHRASES = read_json(os.path.join(HERE, "work", "phrases.json"), {}).get("phrases", [])
MOOD = META.get("mood", "tense")

PROG = {
    "tense":  [(50, [50, 53, 57]), (46, [46, 50, 53]), (41, [41, 45, 48]), (48, [48, 52, 55])],
    "warm":   [(48, [48, 52, 55]), (43, [43, 47, 50]), (45, [45, 48, 52]), (41, [41, 45, 48])],
    "wonder": [(45, [45, 48, 52]), (41, [41, 45, 48]), (48, [48, 52, 55]), (43, [43, 47, 50])],
    "dark":   [(50, [50, 53, 56]), (44, [44, 48, 51]), (46, [46, 50, 53]), (51, [51, 55, 58])],
}
prog = PROG.get(MOOD, PROG["tense"])
BPM = 68 if MOOD in ("warm", "wonder") else 72
beat = 60 / BPM


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def lp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)


def hp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)


def place(buf, sig, t0, gain=1.0):
    i = int(max(0.0, t0) * SR)
    j = min(N, i + len(sig))
    if 0 <= i < N and j > i:
        buf[i:j] += sig[: j - i] * gain


midi = lambda m: 440 * 2 ** ((m - 69) / 12)


def pluck(f, dur=0.4, bright=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((bright ** k) * np.sin(2 * np.pi * f * (k + 1) * t + k) / (k + 1) for k in range(6))
    return (s * env(n, 0.004, dur * 0.34)).astype(np.float32)


def pad(fs, dur):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        s += np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2 * t) + 0.12 * np.sin(2 * np.pi * f * 3 * t)
    a = np.minimum(1, t / 0.45) * np.minimum(1, np.clip((dur - t) / 0.5, 0, 1))
    return lp_fast((s * a).astype(np.float32), 1400) / len(fs)


def kick():
    n = int(0.5 * SR); t = np.arange(n) / SR; f = 46 + 60 * np.exp(-t * 22)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5)).astype(np.float32)


def tom(f0=90, d=0.35):
    n = int(d * SR); t = np.arange(n) / SR
    f = f0 * (1 + 0.35 * np.exp(-t * 18))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)).astype(np.float32)


# ---------------- music ----------------
music = np.zeros(N, np.float32)
t0, bar, end = 1.6, 0, DUR - 1.8
while t0 < end:
    root, ch = prog[bar % 4]
    place(music, pad([midi(root - 12), midi(ch[0]), midi(ch[1])], beat * 4 * 1.05), t0, 0.095)
    for b in range(4):
        tb = t0 + b * beat
        if tb >= end:
            break
        if b % 2 == 0:
            place(music, kick(), tb, 0.16)
        place(music, pluck(midi(root - 12), 0.5, 0.35), tb, 0.26)
        if b % 2 == 1:
            place(music, pluck(midi(ch[(bar + b) % 3] + 12), 0.3, 0.6), tb, 0.085)
    if bar % 2 == 0:
        place(music, tom(72, 0.6), t0 + beat * 3, 0.18)
    bar += 1
    t0 += beat * 4

mid = DUR * 0.5
dn = int(min(30.0, DUR * 0.55) * SR)
td = np.arange(dn) / SR
drone = np.sin(2 * np.pi * 36.7 * td) + 0.45 * np.sin(2 * np.pi * 55 * td) + 0.2 * np.sin(2 * np.pi * 73.4 * td)
drone *= np.minimum(1, td / 2.0) * np.minimum(1, np.clip((dn / SR - td) / 4.0, 0, 1))
place(music, lp_fast(drone.astype(np.float32), 300), mid - 4, 0.10 if MOOD != "tense" else 0.14)

place(music, pad([midi(38), midi(45), midi(50), midi(53)], 4.4), DUR - 4.6, 0.15)
place(music, pluck(midi(62), 1.3, 0.5), DUR - 4.0, 0.14)
place(music, pluck(midi(69), 1.5, 0.5), DUR - 3.2, 0.10)
fade = np.minimum(1, np.clip((DUR - t_all) / 2.4, 0, 1)).astype(np.float32)
fade *= np.minimum(1, t_all / 1.2).astype(np.float32)
music *= fade

# ---------------- sfx ----------------
sfx = np.zeros(N, np.float32)


def noise(d):
    return rng.standard_normal(int(d * SR)).astype(np.float32)


def whoosh(d=0.9, up=True):
    n = int(d * SR); t = np.arange(n) / SR
    x = lp_fast(noise(d), 900)
    x *= np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return x.astype(np.float32)


def boom(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    f = 44 + 50 * np.exp(-t * 9)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    s += lp_fast(noise(d), 180) * np.exp(-t * 5) * 0.5
    return (s * np.minimum(1, t / 0.01)).astype(np.float32)


def riser(d=2.4):
    n = int(d * SR); t = np.arange(n) / SR
    x = hp_fast(lp_fast(noise(d), 2200), 400)
    return (x * (t / d) ** 2.2).astype(np.float32)


def chime(f=880, d=1.4):
    n = int(d * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t) + 0.25 * np.sin(2 * np.pi * f * 3.02 * t)
    return (s * np.exp(-t * 3.4) * np.minimum(1, t / 0.005) * 0.5).astype(np.float32)


starts = [p["s"] for p in PHRASES] or [0.5]
place(sfx, boom(1.4), max(0.0, starts[0] - 0.05), 0.30)
for i, ts in enumerate(starts[1:], 1):
    if ts > DUR - 0.8:
        continue
    place(sfx, whoosh(0.55 if i % 2 else 0.4), max(0.0, ts - 0.22), 0.10)
    if i % 4 == 0:
        place(sfx, chime(660 if i % 8 else 990, 1.0), ts, 0.05)
place(sfx, riser(2.0), DUR * 0.62, 0.10 if MOOD != "tense" else 0.14)
place(sfx, chime(523, 1.8), DUR - 1.6, 0.07)


def write(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


write(os.path.join(HERE, "music.wav"), music)
write(os.path.join(HERE, "sfx.wav"), sfx)
print("music.wav / sfx.wav  %.3f s  mood=%s" % (DUR, MOOD), "music peak", float(np.abs(music).max()))
