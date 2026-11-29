#!/usr/bin/env python3
"""Biblioteca de efectos de sonido ORIGINALES (síntesis propia, sin licencias de terceros).

  python3 -I tools/sfx_synth.py   -> public/sfx/*.wav (48 kHz, estéreo, normalizados por RMS a -24 dBFS)

Diseño: sonidos suaves y "de documental" — ruido rosa filtrado con resonancia móvil (aire), graves
redondos, nada de siseo agudo; filtro paso bajo final a 7 kHz y reverberación corta.
Efectos: whoosh, whoosh_long, whoosh_short, swish_soft, riser, impact_soft, impact_deep, sub_drop,
pop, tick, tick_count, draw_line, shimmer, map_reveal, paper, camera_shutter.
La mezcla (07_mix.py) los coloca ~20 dB por debajo de la voz.
"""
import wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000
OUT = Path(__file__).resolve().parent.parent / "public/sfx"
rng = np.random.default_rng(42)

def pink(n):
    w = rng.standard_normal(n)
    f = np.fft.rfft(w); k = np.arange(len(f)); k[0] = 1
    return np.fft.irfft(f / np.sqrt(k), n)

def svf_bp(x, fc, q=1.2):
    """filtro de estado variable (paso banda) con frecuencia variable en el tiempo"""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    g = np.tan(np.pi * np.clip(fc, 20, SR * 0.45) / SR); k = 1 / q
    a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2
    ic1 = ic2 = 0.0; y = np.empty_like(x)
    for i in range(len(x)):
        v3 = x[i] - ic2; v1 = a1[i] * ic1 + a2[i] * v3; v2 = ic2 + a2[i] * ic1 + a3[i] * v3
        ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; y[i] = v1
    return y

def lp(x, fc, order=4):
    return signal.sosfiltfilt(signal.butter(order, fc, "low", fs=SR, output="sos"), x, axis=0)
def hp(x, fc, order=2):
    return signal.sosfiltfilt(signal.butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)

def bell(n, peak=0.55, sharp=2.0):
    t = np.linspace(0, 1, n)
    a = np.where(t < peak, (t / peak) ** sharp, ((1 - t) / (1 - peak)) ** (sharp * 0.8))
    return 0.5 - 0.5 * np.cos(np.pi * np.clip(a, 0, 1))

def decay(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))

def sine(n, f0, f1=None):
    f = np.geomspace(f0, f1 or f0, n); return np.sin(2 * np.pi * np.cumsum(f) / SR)

def verb(x, secs=0.7, mix=0.18):
    n = int(secs * SR); ir = lp(rng.standard_normal(n) * decay(n, secs / 5), 4000)
    ir /= np.sqrt((ir ** 2).sum())
    wet = signal.fftconvolve(x, ir)[: len(x)]
    return x * (1 - mix) + wet * mix * 3

def stereo(x, p0=-0.5, p1=0.5):
    p = np.linspace(p0, p1, len(x)); return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1)

def save(name, x, tail=0.4):
    x = np.asarray(x, float)
    if x.ndim == 1: x = np.stack([x, x], 1)
    x = np.concatenate([x, np.zeros((int(tail * SR), 2))])
    x = lp(hp(x, 45), 7000)
    rms = np.sqrt(np.mean(x[np.abs(x).max(1) > np.abs(x).max() * 0.05] ** 2))
    x = x / (rms + 1e-12) * 10 ** (-24 / 20)
    pk = np.abs(x).max()
    if pk > 0.5: x *= 0.5 / pk
    f = int(0.01 * SR); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())

def whoosh(dur, f0, f1, peak=0.55, q=1.0, rumble=0.25, pan=(-0.6, 0.6)):
    n = int(dur * SR); env = bell(n, peak, 2.2)
    fc = f0 * (f1 / f0) ** env                     # el filtro sube con la intensidad (efecto Doppler)
    air = svf_bp(pink(n), fc, q) * env
    body = lp(pink(n), 260) * env ** 1.5 * rumble * 4
    return stereo(verb(air + body, 0.5, 0.12), *pan)

def main():
    save("whoosh", whoosh(1.1, 220, 1600))
    save("whoosh_long", whoosh(2.2, 140, 1300, peak=0.6, rumble=0.35, pan=(-0.8, 0.8)))
    save("whoosh_short", whoosh(0.55, 350, 2200, peak=0.5, q=1.3))
    save("swish_soft", whoosh(0.8, 500, 2400, peak=0.45, q=1.6, rumble=0.05, pan=(0.4, -0.4)))
    n = int(2.4 * SR); t = np.linspace(0, 1, n)
    rise = svf_bp(pink(n), 250 * (16 ** t ** 1.6), 0.9) * t ** 2.2 + 0.25 * sine(n, 110, 220) * t ** 3
    save("riser", verb(rise * (1 - np.clip((t - 0.96) / 0.04, 0, 1)), 0.9, 0.2))
    for name, f0, f1, tau, d in (("impact_soft", 72, 48, 0.28, 1.4), ("impact_deep", 55, 36, 0.5, 2.2), ("sub_drop", 110, 38, 0.45, 1.6)):
        n = int(d * SR)
        body = sine(n, f0, f1) * decay(n, tau)
        thump = lp(rng.standard_normal(n), 380) * decay(n, 0.035) * 1.2
        save(name, verb(body + thump, 1.0, 0.15))
    n = int(0.22 * SR); save("pop", verb(sine(n, 950, 480) * decay(n, 0.045) + 0.15 * lp(rng.standard_normal(n), 2500) * decay(n, 0.004), 0.3, 0.1), 0.2)
    n = int(0.08 * SR); tk = (sine(n, 1700) + 0.4 * sine(n, 2650)) * decay(n, 0.012); save("tick", tk, 0.1)
    out = np.zeros(int(1.4 * SR)); tt, gap = 0.0, 0.045
    while tt < 1.15:
        i = int(tt * SR); seg = tk[: len(out) - i]; out[i:i + len(seg)] += seg * (0.6 + 0.4 * (1 - tt))
        tt += gap; gap *= 1.09
    save("tick_count", out, 0.2)
    n = int(1.3 * SR); save("draw_line", stereo(svf_bp(pink(n), 900 + 500 * np.sin(np.linspace(0, 9, n)) ** 2, 2.0) * bell(n, 0.3, 1.5), -0.5, 0.5))
    n = int(2.0 * SR); t = np.linspace(0, 1, n)
    pad = sum(sine(n, f) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.7 + k * 0.23) * t + k)) for k, f in enumerate([523.25, 659.25, 783.99, 1046.5]))
    save("shimmer", verb(pad * bell(n, 0.35, 1.5) * 0.4, 1.2, 0.3))
    reveal = lp(pink(n), 700) * bell(n, 0.45, 1.6) + 0.35 * (sine(n, 65.4) + 0.5 * sine(n, 98)) * bell(n, 0.5, 1.4)
    save("map_reveal", verb(reveal, 1.2, 0.25))
    n = int(0.6 * SR); save("paper", svf_bp(pink(n), 1800, 0.8) * bell(n, 0.2, 1.5))
    n = int(0.3 * SR); sh = lp(rng.standard_normal(n), 5000) * (decay(n, 0.008) + np.roll(decay(n, 0.01), int(0.08 * SR)) * 0.8)
    save("camera_shutter", sh, 0.15)
    print("OK", sorted(p.stem for p in OUT.glob("*.wav")))

if __name__ == "__main__":
    main()
