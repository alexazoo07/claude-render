#!/usr/bin/env python3
"""Paso 1b — Alargar el vídeo SIN tocar la voz: pausas entre frases + interludios sin narración.

  python3 -I tools/01b_retime.py public/work/X --target 490 [--interludes "24.2:9,62.0:10,..."] [--max-pause 1.6]

* Corta SOLO en silencios entre frases (nunca dentro de una palabra) y copia cada trozo de voz bit a bit.
* `--interludes T:S,...`: tras la frase que termina antes del segundo T (del audio ORIGINAL) se abre un hueco de S segundos
  (montaje de vídeo real/animación con música). Si no se indican, se colocan automáticamente en los cambios de bloque.
* El resto del tiempo que falta para `--target` se reparte entre las pausas de frase (0,25-max-pause s; más tras
  preguntas, revelaciones y cifras).
* Guarda el original en narration_original.wav y reescribe narration.wav, transcript.json, pauses.json, energy.json,
  subtitles.srt; escribe retime.json (mapa de tiempos e interludios). Después hay que volver a ejecutar 03_analyze.py.
"""
import json, re, shutil, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000

def read_wav(p):
    with wave.open(str(p)) as w:
        assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").copy()

def write_wav(p, x):
    with wave.open(str(p), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.astype("<i2").tobytes())

def main(a):
    work = Path(a[0]); target = float(a[a.index("--target") + 1])
    maxp = float(a[a.index("--max-pause") + 1]) if "--max-pause" in a else 1.6
    orig = work / "narration_original.wav"
    if not orig.exists(): shutil.copy(work / "narration.wav", orig)
    if (work / "transcript_original.json").exists(): tr = json.loads((work / "transcript_original.json").read_text())
    else:
        tr = json.loads((work / "transcript.json").read_text()); (work / "transcript_original.json").write_text(json.dumps(tr, ensure_ascii=False))
    x = read_wav(orig); dur = len(x) / SR
    words = [w for s in tr["segments"] for w in s["words"]]
    # límites de frase = huecos tras palabras que terminan en . ? ! (o > 0,5 s de silencio)
    cuts = []
    for i in range(len(words) - 1):
        gap = words[i + 1]["start"] - words[i]["end"]
        if re.search(r"[.?!…]$", words[i]["w"]) or gap > 0.5:
            # punto de corte: centro del tramo de SILENCIO REAL más largo cerca del hueco (las marcas de Whisper
            # pueden desviarse ~0,1 s). Si no hay al menos 40 ms por debajo de -42 dBFS, NO se corta aquí (evita voz cortada).
            s0 = int(max(0, words[i]["end"] - 0.15) * SR); s1 = int(min(dur, words[i + 1]["start"] + 0.15) * SR)
            hop = int(0.005 * SR); fr = x[s0:s1].astype(np.float32) / 32768
            nfr = len(fr) // hop
            if nfr < 8: continue
            db = 20 * np.log10(np.sqrt(np.mean(fr[:nfr * hop].reshape(nfr, hop) ** 2, 1)) + 1e-9)
            quiet = db < -42
            best, run, bs = 0, 0, -1
            for k in range(nfr):
                run = run + 1 if quiet[k] else 0
                if run > best: best, bs = run, k - run + 1
            if best * 5 < 40: continue
            c = s0 + (bs + best // 2) * hop
            kind = "q" if words[i]["w"].endswith("?") else ("." if re.search(r"[.!…]$", words[i]["w"]) else ",")
            cuts.append({"i": i, "t": c / SR, "kind": kind, "text_before": words[i]["w"]})
    extra = max(0.0, target - dur)
    inter = []
    if "--interludes" in a:
        for item in a[a.index("--interludes") + 1].split(","):
            T, S = map(float, item.split(":"))
            # solo tras final de frase (punto, interrogación, exclamación): nunca a media frase
            c = max((c for c in cuts if c["t"] <= T + 0.3 and c["kind"] in ".q"), key=lambda c: c["t"])
            inter.append((c["t"], S))
    inter_total = sum(s for _, s in inter)
    rest = max(0.0, extra - inter_total)
    weights = {c["t"]: (2.2 if c["kind"] == "q" else 1.4 if c["kind"] == "." else 0.6) for c in cuts}
    wsum = sum(weights.values()) or 1
    pad = {c["t"]: min(maxp, rest * weights[c["t"]] / wsum) for c in cuts}
    for t, s in inter: pad[t] = pad.get(t, 0) + s
    # reconstrucción: trozos originales intactos + silencio digital
    pieces, tmap, cur, shift = [], [], 0, 0.0
    for c in sorted(cuts, key=lambda c: c["t"]):
        e = int(round(c["t"] * SR))
        pieces.append(x[cur:e]); tmap.append([cur / SR, e / SR, shift])
        n = int(round(pad.get(c["t"], 0) * SR)); pieces.append(np.zeros(n, dtype="<i2")); shift += n / SR; cur = e
    pieces.append(x[cur:]); tmap.append([cur / SR, len(x) / SR, shift])
    y = np.concatenate(pieces)
    # verificación: la voz concatenada sin los silencios añadidos es idéntica al original
    rebuilt = np.concatenate([p for k, p in enumerate(pieces) if k % 2 == 0])
    assert np.array_equal(rebuilt, x), "la voz no es idéntica"
    write_wav(work / "narration.wav", y)
    def nt(t):
        for a0, a1, sh in tmap:
            if t <= a1 + 1e-6: return round(t + sh, 3)
        return round(t + tmap[-1][2], 3)
    tr2 = json.loads(json.dumps(tr))
    for s in tr2["segments"]:
        s["start"], s["end"] = nt(s["start"]), nt(s["end"])
        for w in s["words"]: w["start"], w["end"] = nt(w["start"]), nt(w["end"])
    tr2["duration"] = len(y) / SR
    (work / "transcript.json").write_text(json.dumps(tr2, ensure_ascii=False, indent=1))
    inter_new = [{"start": nt(t) + 0.15, "end": nt(t) + s + 0.15 - 0.3, "after": t} for t, s in inter]
    # interludio: desde el final de la voz hasta el comienzo de la siguiente frase
    for it in inter_new:
        it["start"] = round(nt(it["after"]) + 0.05, 3); it["end"] = round(it["start"] + dict(inter)[it["after"]], 3)
    (work / "retime.json").write_text(json.dumps({"original_duration": dur, "new_duration": len(y) / SR, "map": tmap,
                                                  "interludes": inter_new}, indent=1))
    # recalcula pausas, energía y subtítulos con los nuevos tiempos (reutiliza 01_transcribe sin volver a transcribir)
    sd = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(work / "narration.wav"), "-af", "silencedetect=noise=-35dB:d=0.28", "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(v) for v in re.findall(r"silence_start: ([\d.]+)", sd)]; en = [float(v) for v in re.findall(r"silence_end: ([\d.]+)", sd)]
    (work / "pauses.json").write_text(json.dumps([{"start": p, "end": q, "dur": round(q - p, 3)} for p, q in zip(st, en)]))
    f = y.astype(np.float32) / 32768; hop = 2400
    (work / "energy.json").write_text(json.dumps({"hop_s": 0.05, "rms": [round(float(np.sqrt(np.mean(f[i:i + hop] ** 2) + 1e-12)), 5) for i in range(0, len(f), hop)]}))
    srt = (work / "subtitles.srt").read_text(encoding="utf-8")
    def fix(m):
        h, mi, s, ms = map(int, m.groups()); t = nt(h * 3600 + mi * 60 + s + ms / 1000)
        h, r = divmod(t, 3600); mi, s = divmod(r, 60)
        return f"{int(h):02}:{int(mi):02}:{int(s):02},{int(round((s % 1) * 1000)):03}"
    if not (work / "subtitles_original.srt").exists(): (work / "subtitles_original.srt").write_text(srt, encoding="utf-8")
    srt = (work / "subtitles_original.srt").read_text(encoding="utf-8")
    (work / "subtitles.srt").write_text(re.sub(r"(\d\d):(\d\d):(\d\d),(\d\d\d)", fix, srt), encoding="utf-8")
    print(f"OK {dur:.1f}s -> {len(y) / SR:.1f}s  ({len(inter)} interludios = {inter_total:.0f}s, pausas = {rest:.0f}s repartidos en {len(cuts)} cortes). Voz idéntica: sí")
    for it in inter_new: print(f"  interludio {it['start']:.1f}-{it['end']:.1f}")

if __name__ == "__main__":
    main(sys.argv[1:])
