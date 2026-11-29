#!/usr/bin/env python3
"""Paso 1 — Análisis y transcripción de la narración.

Uso: python3 -I tools/01_transcribe.py input/narracion.mp3 work/
Salida (work/):
  narration.wav        copia 48 kHz mono (la voz NO se modifica: solo se remuestrea para el análisis)
  audio_info.json      duración, sample rate, canales, loudness (EBU R128), pico
  transcript.json      segmentos + palabras con timestamps (faster-whisper, word_timestamps)
  pauses.json          silencios detectados (silencedetect) -> cortes naturales
  energy.json          envolvente RMS cada 50 ms -> tono/intensidad de la voz
  subtitles.srt        subtítulos separados (máx. 42 caracteres x 2 líneas)

Modelo: variable WHISPER_MODEL (ruta a modelo CTranslate2 o nombre: small, medium, large-v3).
Por defecto usa models/whisper-small-ct2 si existe, si no 'large-v3' (requiere internet la 1.ª vez).
"""
import json, os, re, subprocess, sys
from pathlib import Path

def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def main():
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    wav = out / "narration.wav"
    r = sh(["ffmpeg", "-hide_banner", "-y", "-i", str(src), "-vn", "-ac", "1", "-ar", "48000", str(wav)])
    if r.returncode: print(r.stderr); sys.exit(2)

    # --- info + loudness
    p = json.loads(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=sample_rate,channels,codec_name",
                       "-of", "json", str(src)]).stdout)
    dur = float(p["format"]["duration"])
    ln = sh(["ffmpeg", "-hide_banner", "-i", str(wav), "-af", "loudnorm=print_format=json", "-f", "null", "-"]).stderr
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", ln, re.S)
    loud = json.loads(m.group(0)) if m else {}
    info = {"source": str(src), "duration": dur, "stream": p.get("streams", [{}])[0],
            "integrated_lufs": float(loud.get("input_i", "nan")), "true_peak": float(loud.get("input_tp", "nan"))}
    (out / "audio_info.json").write_text(json.dumps(info, indent=2))

    # --- pausas naturales
    sd = sh(["ffmpeg", "-hide_banner", "-i", str(wav), "-af", "silencedetect=noise=-35dB:d=0.28", "-f", "null", "-"]).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", sd)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", sd)]
    pauses = [{"start": s, "end": e, "dur": round(e - s, 3)} for s, e in zip(starts, ends)]
    (out / "pauses.json").write_text(json.dumps(pauses, indent=1))

    # --- energía (tono de la voz)
    import numpy as np, wave
    with wave.open(str(wav)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    hop = 2400
    rms = [float(np.sqrt(np.mean(a[i:i + hop] ** 2) + 1e-12)) for i in range(0, len(a), hop)]
    (out / "energy.json").write_text(json.dumps({"hop_s": 0.05, "rms": [round(x, 5) for x in rms]}))

    # --- transcripción con timestamps por palabra
    from faster_whisper import WhisperModel
    here = Path(__file__).resolve().parent.parent
    model_name = os.environ.get("WHISPER_MODEL") or (
        str(here / "models/whisper-small-ct2") if (here / "models/whisper-small-ct2/model.bin").exists() else "large-v3")
    lang = os.environ.get("NARRATION_LANG", "es")
    model = WhisperModel(model_name, device="auto", compute_type="int8")
    # audio decodificado con FFmpeg (evita depender de la versión de PyAV)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True).stdout
    audio16 = np.frombuffer(raw, dtype=np.float32)
    segs, meta = model.transcribe(audio16, language=lang, word_timestamps=True, vad_filter=True,
                                  beam_size=5, condition_on_previous_text=False)
    S = []
    for s in segs:
        S.append({"start": round(s.start, 3), "end": round(s.end, 3), "text": s.text.strip(),
                  "words": [{"w": x.word.strip(), "start": round(x.start, 3), "end": round(x.end, 3),
                             "p": round(x.probability, 3)} for x in (s.words or [])]})
        print(f"[{s.start:7.2f}] {s.text.strip()}", flush=True)
    (out / "transcript.json").write_text(json.dumps({"model": model_name, "language": meta.language,
                                                     "duration": dur, "segments": S}, ensure_ascii=False, indent=1))

    # --- SRT (separado; quemarlo en el vídeo es opcional y está desactivado por defecto)
    words = [w for s in S for w in s["words"]]
    cues, cur = [], []
    for w in words:
        cur.append(w)
        txt = " ".join(x["w"] for x in cur)
        if len(txt) > 70 or w["w"].endswith((".", "?", "!")) or (cur[-1]["end"] - cur[0]["start"]) > 5.5:
            cues.append(cur); cur = []
    if cur: cues.append(cur)
    def ts(t):
        h, r = divmod(t, 3600); m, s = divmod(r, 60)
        return f"{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)):03}"
    lines = []
    for i, c in enumerate(cues, 1):
        txt = " ".join(x["w"] for x in c)
        if len(txt) > 42:
            cut = txt.rfind(" ", 0, len(txt) // 2 + 8)
            txt = txt[:cut] + "\n" + txt[cut + 1:]
        lines += [str(i), f"{ts(c[0]['start'])} --> {ts(c[-1]['end'])}", txt, ""]
    (out / "subtitles.srt").write_text("\n".join(lines), encoding="utf-8")
    print(f"OK {len(S)} segmentos, {len(words)} palabras, {len(pauses)} pausas, {dur:.1f}s")

if __name__ == "__main__":
    main()
