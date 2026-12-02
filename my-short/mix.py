#!/usr/bin/env python3
"""mix.py — junta voz + trilha + SFX nos niveis que a skill exige.

Uso:  python3 mix.py voice.mp3 music.wav sfx.wav [--music-db -12] [--out mix_raw.wav]

Regras (Etapa 4.7 da skill, e o motivo deste arquivo existir):
  * a trilha fica a 50% do RMS com gate da voz  -> -6,0 dB
  * os SFX ficam a 50% ou menos, com o pico limitado a 0,7x o pico da voz
  * NADA de ducking nem compressao: so ganho linear + um limitador de pico na mixagem toda
  * imprime os niveis medidos

O kit veio sem este arquivo (o audio.py do exemplo mixava com envelope follower,
que e justamente o ducking que a regra proibe).

SOBRE o --music-db: a skill diz -6 dB (50% do RMS). Medido em faixas, esse -6 dB
largo ainda deixa a valsa com acordeao +4,7 dB ACIMA da voz na faixa da fala
(300-3000 Hz) e +8,2 dB no brilho (2-8 kHz), que e onde a consoante vive. O dono
ouviu e reprovou ("quase nao consigo ouvir a voz"). Trava entao em -12 dB, com o
restante do ganho feito no carve de voz do audio.py, nao aqui.
"""
import subprocess, sys, wave

SR = 48000
HOP = 480  # 10 ms


def decode(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True).stdout
    if not raw:
        sys.exit("NAO DECODEI " + path + " (ffmpeg no PATH?)")
    import numpy as np
    return np.frombuffer(raw, np.float32).copy()


def frame_rms(x):
    import numpy as np
    n = len(x) // HOP * HOP
    if n == 0:
        return np.zeros(1, np.float32)
    return np.sqrt((x[:n].reshape(-1, HOP) ** 2).mean(1))


def gate_mask(voice):
    """janelas de 10 ms onde ha fala; o resto e silencio e nao entra na media"""
    import numpy as np
    r = frame_rms(voice)
    floor = max(r.max() * 0.05, 1e-4)
    on = r > floor
    # segura o gate 3 janelas alem do fim de cada palavra, para nao cortar consoante
    hold = on.copy()
    for i in range(len(on)):
        if on[i]:
            hold[i:min(i + 3, len(on))] = True
    m = np.repeat(hold, HOP)
    if len(m) < len(voice):
        m = np.concatenate([m, np.zeros(len(voice) - len(m), bool)])
    return m[:len(voice)]


def rms_in(x, mask):
    import numpy as np
    v = x[mask]
    if v.size == 0:
        return 0.0
    return float(np.sqrt((v ** 2).mean()))


def db(a, b):
    import math
    return 20 * math.log10(a / b) if a > 0 and b > 0 else float("-inf")


BANDS = ((300, 3000, "fala 300-3k", -8.0), (2000, 8000, "brilho 2-8k", -6.0))


def band_rms(x, lo, hi):
    """RMS dentro da faixa, medido em janelas de 1 s (FFT por janela)"""
    import numpy as np
    w = SR
    X = np.fft.rfft(x[: len(x) // w * w].reshape(-1, w), axis=1)
    f = np.fft.rfftfreq(w, 1 / SR)
    g = ((f >= lo) & (f <= hi))[None, :]
    y = np.fft.irfft(X * g, w, axis=1)
    return np.sqrt((y ** 2).mean(1))


def band_db(voice, music, sfx, mask):
    """a prova de inteligibilidade: em cada faixa a trilha tem de ficar abaixo da voz
    pelo piso pedido (8 dB na fala, 6 dB no brilho). Devolve o pior excesso em dB."""
    import numpy as np
    secs = len(voice) // SR
    act = mask[: secs * SR].reshape(-1, SR).mean(1) > 0.25
    pior = 0.0
    for lo, hi, nome, piso in BANDS:
        rv, rm, rs = band_rms(voice, lo, hi), band_rms(music, lo, hi), band_rms(sfx, lo, hi)
        k = min(len(rv), len(rm), len(rs), len(act)); a = act[:k]
        vb = float(np.sqrt((rv[:k][a] ** 2).mean())) if a.any() else 0.0
        mb = float(np.sqrt((rm[:k][a] ** 2).mean())) if a.any() else 0.0
        sb = float(np.sqrt((rs[:k][a] ** 2).mean())) if a.any() else 0.0
        d = db(mb, vb)
        pior = max(pior, d - piso)
        print("  %-14s voz %.5f | trilha %+.2f dB (piso %+.1f) | SFX %+.2f dB" % (nome, vb, d, piso, db(sb, vb)))
    return pior


def main():
    import numpy as np
    flags = {}
    args = []
    a = sys.argv[1:]
    i = 0
    while i < len(a):
        if a[i].startswith("--"):
            flags[a[i][2:]] = a[i + 1]; i += 2
        else:
            args.append(a[i]); i += 1
    out = flags.get("out", "mix_raw.wav")
    target_db = float(flags.get("music-db", -12.0))
    voice0, music0, sfx0 = decode(args[0]), decode(args[1]), decode(args[2])
    # a mixagem dura o video inteiro, nao o que o decodificador do mp3 devolver
    N = max(len(voice0), len(music0), len(sfx0))

    def fit(x):
        y = np.zeros(N, np.float32)
        y[:min(N, len(x))] = x[:N]
        return y
    voice, music, sfx = fit(voice0), fit(music0), fit(sfx0)

    mask = gate_mask(voice)
    v_rms = rms_in(voice, mask)
    v_peak = float(np.abs(voice).max())

    # ganho linear puro: a trilha no alvo pedido, medido no gate da voz
    m_rms = rms_in(music, mask)
    g_music = (10 ** (target_db / 20) * v_rms) / m_rms if m_rms > 0 else 0.0

    # SFX: alvo 50% do RMS, mas o teto de pico manda (0,7x o pico da voz)
    s_rms = rms_in(sfx, mask)
    g_sfx = (0.5 * v_rms) / s_rms if s_rms > 0 else 0.0
    s_peak = float(np.abs(sfx).max())
    if s_peak > 0:
        g_sfx = min(g_sfx, 0.7 * v_peak / s_peak)

    mix = voice + music * g_music + sfx * g_sfx
    # unico limitador de pico de toda a cadeia, sem alterar proporcao entre as camadas
    peak = float(np.abs(mix).max())
    ceiling = 0.985
    if peak > ceiling:
        mix = np.tanh(mix * (ceiling / peak)) / np.tanh(1.0)
        peak = float(np.abs(mix).max())

    fade = int(0.04 * SR)
    if N > fade:
        mix[-fade:] *= np.linspace(1, 0, fade)
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

    m_after = rms_in(music * g_music, mask)
    s_after = rms_in(sfx * g_sfx, mask)
    print("voz    RMS(gate) %8.5f   pico %.3f" % (v_rms, v_peak))
    print("trilha RMS(gate) %8.5f   pico %.3f   -> %+.2f dB contra a voz (alvo %+.2f)"
          % (m_after, float(np.abs(music * g_music).max()), db(m_after, v_rms), target_db))
    print("SFX    RMS(gate) %8.5f   pico %.3f   -> %+.2f dB (teto de pico %.2f x voz)"
          % (s_after, float(np.abs(sfx * g_sfx).max()), db(s_after, v_rms),
             float(np.abs(sfx * g_sfx).max()) / v_peak if v_peak else 0))
    print("mix    pico %.3f  dur %.2f s  -> %s" % (peak, N / SR, out))
    worst = band_db(voice, music * g_music, sfx * g_sfx, mask)
    ok = abs(db(m_after, v_rms) - target_db) < 0.15 and db(s_after, v_rms) <= 0.05 and worst <= 0.0
    print("PORTAO:", "OK" if ok else "FORA DA REGA",
          "(trilha no alvo pedido, SFX <= 50%%, trilha abaixo da voz por faixa; excesso medido %+.2f dB)" % worst)


if __name__ == "__main__":
    main()
