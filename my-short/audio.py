"""Synthesized music bed + SFX for 'The Rainmaker Who Drowned San Diego' (69.25 s).

Writes music.wav and sfx.wav; mix.py does the levels (no ducking in here).
"""
import numpy as np, subprocess, wave

SR = 48000
DUR = 69.250612
N = int(round(DUR * SR))
rng = np.random.default_rng(11)
t_all = np.arange(N) / SR


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


def lp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)


def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)


def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N and j > i:
        buf[i:j] += sig[: j - i] * gain


midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------------- music ----------------
music = np.zeros(N, np.float32)
BPM = 72; beat = 60 / BPM
# Dm - Bb - F - C  (western minor)
prog = [(50, [50, 53, 57]), (46, [46, 50, 53]), (41, [41, 45, 48]), (48, [48, 52, 55])]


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


# bed: bars of 4 beats, from 2.0 s to 66.5 s
t0 = 2.0
bar = 0
while t0 < 66.5:
    root, ch = prog[bar % 4]
    storm = 28.0 <= t0 < 42.0
    court = 47.0 <= t0 < 62.0
    # sustained pad
    place(music, pad([midi(root - 12), midi(ch[0]), midi(ch[1])], beat * 4 * 1.05), t0, 0.10 if not storm else 0.13)
    if not court:
        for b in range(4):
            tb = t0 + b * beat
            if tb >= 66.5: break
            if b % 2 == 0:
                place(music, kick(), tb, 0.30 if storm else 0.20)
            place(music, pluck(midi(root - 12), 0.5, 0.35), tb, 0.30)
            if b % 2 == 1:
                place(music, pluck(midi(ch[(bar + b) % 3] + 12), 0.3, 0.6), tb, 0.10)
    else:
        # court: dry pizzicato on the off-beats only
        for b in range(4):
            tb = t0 + b * beat + beat * 0.5
            if tb < 66.5:
                place(music, pluck(midi(ch[b % 3] + 12), 0.25, 0.7), tb, 0.075)
    if storm and bar % 2 == 0:
        place(music, tom(72, 0.6), t0 + beat * 3, 0.28)
    bar += 1; t0 += beat * 4

# low pedal under the storm and the aftermath
dn = int(40 * SR); td = np.arange(dn) / SR
drone = np.sin(2 * np.pi * 36.7 * td) + 0.45 * np.sin(2 * np.pi * 55 * td) + 0.2 * np.sin(2 * np.pi * 73.4 * td)
drone *= np.minimum(1, td / 2.0) * np.minimum(1, np.clip((40 - td) / 4.0, 0, 1))
place(music, lp_fast(drone.astype(np.float32), 300), 27.0, 0.16)

# warm resolve in the last bars
place(music, pad([midi(38), midi(45), midi(50), midi(53)], 5.2), 63.9, 0.16)
place(music, pluck(midi(62), 1.4, 0.5), 64.2, 0.16)
place(music, pluck(midi(69), 1.6, 0.5), 64.9, 0.12)
# fade out
fade = np.minimum(1, np.clip((DUR - t_all) / 2.6, 0, 1)).astype(np.float32)
music *= fade

# ---------------- sfx ----------------
sfx = np.zeros(N, np.float32)
F = lambda f: f / 30
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)

def wind(d, gust=0.35):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 700) * (0.55 + 0.45 * np.sin(2 * np.pi * gust * t) ** 2)
    s *= np.minimum(1, t / 0.8) * np.minimum(1, np.clip((d - t) / 1.0, 0, 1))
    return hp_fast(s, 120).astype(np.float32)

def wood(f0=140, d=0.28):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t) * np.exp(-t * 26) + lp_fast(noise(d), 2200) * np.exp(-t * 60) * 0.6).astype(np.float32)

def rumble(d):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 140) * 2.6 * np.minimum(1, t / 0.12) * np.exp(-t / (d * 0.5))
    return s.astype(np.float32)

def crash(d=1.6):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for _ in range(16):
        tk = rng.uniform(0, d * 0.55); i = int(tk * SR); g = wood(rng.uniform(55, 130), 0.4) * rng.uniform(0.35, 1.0)
        s[i:i + len(g)] += g[: n - i]
    s += lp_fast(noise(d), 2600) * np.exp(-t * 2.2) * 0.3
    return s

def thunder(d=2.4):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 260) * (np.exp(-t * 1.6) * 1.4 + 0.5 * np.exp(-t * 0.5))
    s += lp_fast(noise(d), 90) * np.exp(-t * 0.9) * 1.1
    return (s * np.minimum(1, t / 0.05)).astype(np.float32)

def water(d, g=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 1100) * 0.55 + hp_fast(lp_fast(noise(d), 5200), 1400) * 0.22
    s *= (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * t))
    s *= np.minimum(1, t / 0.5) * np.minimum(1, np.clip((d - t) / 1.0, 0, 1))
    return (s * g).astype(np.float32)

def paper(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    s = hp_fast(lp_fast(noise(d), 7000), 2200) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t)))
    return (s * np.sin(np.pi * t / d) * 0.9).astype(np.float32)

def sting(fs=(220, 262, 311), d=1.6):
    n = int(d * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * t) * (1 + 0.3 * np.sin(2 * np.pi * 3 * t)) for f in fs)
    s += lp_fast(noise(d), 900) * np.exp(-t * 8)
    s *= np.exp(-t * 1.8) * np.minimum(1, t / 0.02)
    return (s / len(fs)).astype(np.float32)

def gavel():
    out = np.zeros(int(0.9 * SR), np.float32)
    for k, dt in enumerate((0.0, 0.26)):
        g = wood(520, 0.18) * (1.0 if k == 0 else 0.7)
        i = int(dt * SR); out[i:i + len(g)] += g[: len(out) - i]
    return out

# ---- cue table (seconds) ----
place(sfx, wind(9.0, 0.22), 0.0, 0.45)              # empty basin
place(sfx, water(6.0, 0.7), F(141), 0.35)           # the dry reservoir, far water
place(sfx, wind(1.2, 0.6), F(249), 0.25)            # arrival
place(sfx, paper(0.45), F(430), 0.5)                # the contract
for k in range(3):                                   # raising the tower
    place(sfx, wood(150 + k * 20, 0.26), F(600) + k * 0.62, 0.55)
place(sfx, wood(120, 0.3), F(742), 0.45)
place(sfx, thunder(2.6), F(858), 0.75)              # the cloud answers
place(sfx, water(2.2, 0.9), F(900), 0.3)
place(sfx, thunder(3.0), F(978), 0.85)              # the storm breaks
place(sfx, water(15.0, 1.0), F(980), 0.42)          # the flood
place(sfx, rumble(2.6), F(1188), 1.0)               # the dam gives way
place(sfx, crash(2.0), F(1190), 0.8)
place(sfx, water(1.4, 0.8), F(1246), 0.5)
place(sfx, paper(0.7), F(1300), 0.18)               # in the water
place(sfx, sting((196, 233, 294), 1.8), F(1310), 0.55)  # "I made no mistake"
place(sfx, wind(3.0, 0.3), F(1490), 0.28)           # the town returns
place(sfx, gavel(), F(1642), 0.6)                   # the verdict
place(sfx, wind(5.0, 0.18), F(1758), 0.4)           # empty plaza
place(sfx, paper(0.8), F(1876), 0.35)               # the recipe falls
place(sfx, wind(6.0, 0.15), F(1930), 0.3)           # outro


def write(path, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


write("music.wav", music)
write("sfx.wav", sfx)
print("music.wav / sfx.wav  %.3f s" % (N / SR), "music peak", float(np.abs(music).max()))
