#!/usr/bin/env python3
"""Paso 7 — Mezcla de audio: narración INTACTA + efectos + música opcional con ducking.

  python3 -I tools/07_mix.py public/work/X [--music public/music/pista.mp3 --music-db -24] [--sfx-db -6]

* La voz no se acelera, no se recorta, no se ecualiza ni se comprime: se suma tal cual (ganancia 1.0).
* Efectos: los `sfx` de cada escena en su segundo exacto, a `gain` (0-1) relativo a -6 dB por defecto.
* Música (opcional, solo pistas con licencia compatible, p. ej. Biblioteca de audio de YouTube):
  se atenúa automáticamente cuando hay voz (ducking por envolvente).
* Salida: public/work/X/mix.wav (48 kHz, estéreo, 24 bit). El render la usa vía meta.mix.
* Si la suma supera -1 dBTP solo se baja la ganancia de efectos/música; nunca la de la voz.
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent

def decode(path):
    """Decodifica a estéreo SIN cambiar el nivel: un audio mono se duplica tal cual (sin ley de panorama)."""
    ch = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels", "-of", "csv=p=0", str(path)],
                            capture_output=True, text=True).stdout.strip() or 2)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1" if ch == 1 else "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).copy()
    return np.stack([x, x], 1) if ch == 1 else x.reshape(-1, 2)

def active_rms_db(x):
    m = np.abs(x).mean(1); hop = 2400
    r = np.array([np.sqrt(np.mean(m[i:i + hop] ** 2)) for i in range(0, len(m) - hop, hop)])
    r = r[r > r.max() * 10 ** (-30 / 20)]
    return 20 * np.log10(np.sqrt(np.mean(r ** 2)) + 1e-12)

def main(a):
    work = Path(a[0]); sb = json.loads((work / "storyboard.json").read_text())
    music = a[a.index("--music") + 1] if "--music" in a else (str(work / "music.wav") if (work / "music.wav").exists() else None)
    mdb = float(a[a.index("--music-db") + 1]) if "--music-db" in a else -13.0   # música respecto a la voz (sin voz encima)
    sdb = float(a[a.index("--sfx-db") + 1]) if "--sfx-db" in a else -18.0   # efectos respecto a la voz
    voice = decode(ROOT / "public" / sb["meta"]["narration"])
    n = max(len(voice), int(sb["meta"]["duration"] * SR) + 1)
    bed = np.zeros((n, 2), np.float32)
    cache = {}
    vdb = active_rms_db(voice)
    print(f"voz: {vdb:.1f} dB RMS activo; efectos a {sdb:+.0f} dB respecto a la voz")
    for s in sb["scenes"]:
        for x in s.get("sfx", []):
            p = ROOT / "public/sfx" / f"{x['name']}.wav"
            if not p.exists(): print("falta efecto", p); continue
            if x["name"] not in cache:
                c = decode(p); cache[x["name"]] = c / 10 ** (active_rms_db(c) / 20)      # a 0 dB RMS
            # gain 0.5 = nivel de referencia (sdb bajo la voz); 1.0 = +6 dB; 0.25 = -6 dB
            clip = cache[x["name"]] * 10 ** ((vdb + sdb) / 20) * (x.get("gain", 0.5) / 0.5)
            i = int(x["t"] * SR); j = min(n, i + len(clip))
            if i < n: bed[i:j] += clip[: j - i]
    # los efectos se apartan un poco más mientras se habla (ducking suave de 4 dB)
    vm = np.abs(voice.mean(1)); hop = 1200
    ev = np.array([vm[i:i + hop].max(initial=0) for i in range(0, len(vm), hop)])
    ev = np.convolve(ev, np.ones(16) / 16, mode="same"); ev = ev / (ev.max() + 1e-9)
    gsfx = 1 - 0.37 * np.clip(ev * 5, 0, 1)
    bed *= np.interp(np.arange(n), np.arange(len(gsfx)) * hop, gsfx)[:, None]
    if music:
        m = decode(music)
        m = m / 10 ** (active_rms_db(m) / 20) * 10 ** ((vdb + mdb) / 20)
        m = np.resize(m, (n, 2)).astype(np.float32)
        fl = int(3 * SR); m[:fl] *= np.linspace(0, 1, fl)[:, None]; m[-fl:] *= np.linspace(1, 0, fl)[:, None]
        # ducking: envolvente de la voz (ventanas de 50 ms suavizadas) -> -8 dB bajo la voz
        v = np.abs(voice.mean(1)); hop = 2400
        envv = np.array([v[i:i + hop].max(initial=0) for i in range(0, len(v), hop)])
        envv = np.convolve(envv, np.ones(8) / 8, mode="same")
        duck = 1 - 0.62 * np.clip(envv / (envv.max() + 1e-9) * 6, 0, 1)   # ~ -8,4 dB bajo la voz
        g = np.interp(np.arange(n), np.arange(len(duck)) * hop, duck)
        bed += m * g[:, None]
    vv = np.zeros((n, 2), np.float32); vv[: len(voice)] = voice; del voice
    # protección de picos SIN tocar la voz
    peak_v = np.abs(vv).max()
    tot = vv + bed
    if np.abs(tot).max() > 0.89 and np.abs(vv).max() <= 0.89:
        lo, hi = 0.0, 1.0
        for _ in range(20):
            mid = (lo + hi) / 2
            (lo, hi) = (mid, hi) if np.abs(vv + bed * mid).max() <= 0.89 else (lo, mid)
        tot = vv + bed * lo
        print(f"efectos/música reducidos x{lo:.2f} para evitar saturación")
    if peak_v > 0.99: print("AVISO: la narración original ya está al límite (pico", round(peak_v, 3), ") — no se ha modificado.")
    out = work / "mix.wav"
    with wave.open(str(out), "wb") as w:
        w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR)
        x = (np.clip(tot, -1, 1) * (2 ** 23 - 1)).astype("<i4")
        w.writeframes(np.ascontiguousarray(x.view(np.uint8).reshape(-1, 4)[:, :3]).tobytes())
    sb["meta"]["mix"] = f"work/{work.name}/mix.wav"
    (work / "storyboard.json").write_text(json.dumps(sb, ensure_ascii=False, indent=1))
    print("OK", out, f"{n / SR:.1f}s")

if __name__ == "__main__":
    main(sys.argv[1:])
