#!/usr/bin/env python3
"""Música de fondo ORIGINAL (síntesis propia, sin licencias) para documentales geográficos.

  python3 -I tools/music_synth.py public/work/X [--bpm 96] [--seed 3]   -> public/work/X/music.wav

Estilo: cinemático-electrónico tranquilo (pads cálidos, bajo, arpegio pulsado, percusión suave).
Arreglo según retime.json: bajo la voz solo pad + bajo + arpegio suave; en los interludios entra la percusión y
sube la intensidad; final con cierre. Cuadra los compases para que los interludios empiecen en tiempo fuerte cuando
es posible. Recomendado sustituirla por una pista con licencia elegida por Jordi si la tiene (--music en 07_mix.py).
"""
import json, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000

def adsr(n, a, d, s, r):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    e = np.ones(n) * s
    e[:a] = np.linspace(0, 1, a) if a else 1
    e[a:a + d] = np.linspace(1, s, len(e[a:a + d]))
    if r: e[-r:] *= np.linspace(1, 0, len(e[-r:]))
    return e

def saw(f, n, ph=0.0):
    t = np.arange(n) / SR
    return 2 * ((f * t + ph) % 1) - 1

def lp(x, fc, q=0.7):
    sos = signal.butter(2, min(fc, SR * 0.45), "low", fs=SR, output="sos"); return signal.sosfilt(sos, x)

def note(m): return 440 * 2 ** ((m - 69) / 12)

def main(a):
    work = Path(a[0]); bpm = float(a[a.index("--bpm") + 1]) if "--bpm" in a else 96
    rng = np.random.default_rng(int(a[a.index("--seed") + 1]) if "--seed" in a else 3)
    rt = json.loads((work / "retime.json").read_text()) if (work / "retime.json").exists() else {"interludes": [], "new_duration": None}
    with wave.open(str(work / "narration.wav")) as w: dur = w.getnframes() / w.getframerate()
    n = int((dur + 3) * SR)
    beat = 60 / bpm; bar = 4 * beat
    # progresión (vi - IV - I - V en La menor / Do mayor), un acorde por compás
    prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    bassn = [45, 41, 36, 43]
    inter = [(i["start"], i["end"]) for i in rt["interludes"]]
    def intensity(t):
        x = 0.0
        for s, e in inter:
            if s - 1.0 <= t <= e + 0.5: x = max(x, min(1, (t - (s - 1.0)) / 1.0, (e + 0.5 - t) / 0.8))
        return x
    out = np.zeros((n, 2))
    nbars = int(np.ceil(n / SR / bar))
    for b in range(nbars):
        t0 = b * bar; i0 = int(t0 * SR); m = int(bar * SR)
        if i0 >= n: break
        m = min(m, n - i0); ch = prog[b % 4]
        # pad: sierras desafinadas filtradas
        pad = np.zeros(m)
        for k, mm in enumerate(ch + [ch[0] + 12]):
            for det in (-0.08, 0.07):
                pad += saw(note(mm) * 2 ** (det / 12), m, rng.random())
        cut = 900 + 500 * np.sin(np.linspace(0, np.pi, m))
        pad = lp(pad, 1400) * adsr(m, 0.6, 0.5, 0.85, 0.6) * 0.05
        bass = np.sin(2 * np.pi * note(bassn[b % 4]) * np.arange(m) / SR) * adsr(m, 0.02, 0.4, 0.7, 0.3) * 0.16
        out[i0:i0 + m, 0] += pad * 0.95 + bass; out[i0:i0 + m, 1] += pad * 1.05 + bass
        # arpegio en semicorcheas
        for s in range(16):
            ts = t0 + s * beat / 4; j = int(ts * SR); L = int(beat / 4 * SR * 0.9)
            if j + L >= n: break
            mm = (ch + [ch[0] + 12])[[0, 1, 2, 3, 2, 1, 0, 1][s % 8]] + 12
            pl = lp(saw(note(mm), L), 2600) * adsr(L, 0.003, 0.08, 0.15, 0.05) * 0.045
            pan = 0.5 + 0.35 * np.sin(s * 0.7)
            inten = intensity(ts)
            g = 0.55 + 0.45 * inten
            out[j:j + L, 0] += pl * g * (1 - pan); out[j:j + L, 1] += pl * g * pan
        # percusión (solo con intensidad: interludios)
        for s in range(8):
            ts = t0 + s * beat / 2; inten = intensity(ts)
            if inten <= 0.01: continue
            j = int(ts * SR)
            if s % 2 == 0:  # bombo suave en cada tiempo
                L = int(0.35 * SR)
                if j + L < n:
                    f = 110 * np.exp(-np.arange(L) / (0.03 * SR)) + 42
                    k = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-np.arange(L) / (0.11 * SR)) * 0.32 * inten
                    out[j:j + L] += k[:, None]
            if s % 4 == 2:  # caja/palmada filtrada en 2 y 4
                L = int(0.25 * SR)
                if j + L < n:
                    sn = signal.sosfilt(signal.butter(2, [900, 4000], "band", fs=SR, output="sos"), rng.standard_normal(L)) * np.exp(-np.arange(L) / (0.05 * SR)) * 0.12 * inten
                    out[j:j + L] += sn[:, None]
            L = int(0.06 * SR)  # shaker en corcheas
            if j + L < n:
                sh = signal.sosfilt(signal.butter(2, 6000, "high", fs=SR, output="sos"), rng.standard_normal(L)) * np.exp(-np.arange(L) / (0.012 * SR)) * 0.035 * inten
                out[j:j + L] += sh[:, None]
    # reverberación corta y final
    ir = rng.standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / (0.35 * SR)); ir = lp(ir, 3500); ir /= np.sqrt((ir ** 2).sum())
    wet = np.stack([signal.fftconvolve(out[:, c], ir)[:n] for c in range(2)], 1)
    out = out * 0.8 + wet * 0.45
    fo = int(3 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None]; out[: int(1.5 * SR)] *= np.linspace(0, 1, int(1.5 * SR))[:, None]
    out = out / (np.abs(out).max() + 1e-9) * 0.7
    with wave.open(str(work / "music.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype("<i2").tobytes())
    print("OK", work / "music.wav", f"{n / SR:.1f}s, {bpm} bpm, {len(inter)} interludios con percusión")

if __name__ == "__main__":
    main(sys.argv[1:])
