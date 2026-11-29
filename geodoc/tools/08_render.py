#!/usr/bin/env python3
"""Paso 8 — Render por escenas con caché + montaje final.

  python3 -I tools/08_render.py public/work/X [--fps 30] [--uhd] [--only s004,s005] [--concurrency 2] [--scale 1]
                                [--shard i/N --chunks-only]   (reparto entre máquinas en GitHub Actions)

* Cada escena se renderiza como un trozo independiente (out/X/chunks/<id>_<hash>.mp4). El hash incluye
  la escena, sus vecinas (por las transiciones), meta y el código de src/: si cambias UNA escena,
  solo se vuelve a renderizar esa (y, si su transición cambia, la vecina).
* Final: concatenación sin recomprimir + audio mix.wav -> AAC 48 kHz 320 kb/s, MP4 H.264, Rec.709,
  +faststart -> out/X/<titulo>.mp4. Verificación con ffprobe (resolución, fps, duración, fotogramas).
* --fps 30 = modo alternativo rápido; --uhd = 3840x2160 (escala 2 sobre 1080p).
Requiere bundle previo: npx remotion bundle src/index.ts --out-dir build --public-dir public
y la variable BR con la ruta de chrome-headless-shell (source env.sh).
"""
import hashlib, json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def src_hash():
    h = hashlib.sha1()
    for p in sorted((ROOT / "src").rglob("*")):
        if p.is_file(): h.update(p.read_bytes())
    return h.hexdigest()[:10]

def run(cmd):
    print("$", " ".join(cmd)[:220], flush=True)
    return subprocess.run(cmd).returncode

def main(a):
    work = Path(a[0]); name = work.name
    sb = json.loads((work / "storyboard.json").read_text())
    fps = int(a[a.index("--fps") + 1]) if "--fps" in a else sb["meta"]["fps"]
    conc = a[a.index("--concurrency") + 1] if "--concurrency" in a else str(max(1, (os.cpu_count() or 2) // 2))
    scale = "2" if "--uhd" in a else (a[a.index("--scale") + 1] if "--scale" in a else "1")
    only = set(a[a.index("--only") + 1].split(",")) if "--only" in a else None
    shard = tuple(map(int, a[a.index("--shard") + 1].split("/"))) if "--shard" in a else None   # i/N (nube)
    if shard: only = {s["id"] for k, s in enumerate(sb["scenes"]) if k % shard[1] == shard[0]}
    if fps != sb["meta"]["fps"]:
        sb["meta"]["fps"] = fps
    props = ROOT / "out" / name / "props.json"; props.parent.mkdir(parents=True, exist_ok=True)
    props.write_text(json.dumps({"storyboard": sb}, ensure_ascii=False))
    chunks = ROOT / "out" / name / f"chunks_{fps}_{scale}"; chunks.mkdir(parents=True, exist_ok=True)
    br = os.environ.get("BR", "")
    sh = src_hash(); sc = sb["scenes"]; total = round(sb["meta"]["duration"] * fps)
    files = []
    failed = False
    for i, s in enumerate(sc):
        f0 = round(s["start"] * fps); f1 = (round(sc[i + 1]["start"] * fps) if i + 1 < len(sc) else total) - 1
        if f1 < f0: continue
        key = json.dumps([s, sc[i - 1] if i else None, sc[i + 1] if i + 1 < len(sc) else None, sb["meta"], sb.get("patches"), sh, fps, scale], sort_keys=True)
        hh = hashlib.sha1(key.encode()).hexdigest()[:10]
        out = chunks / f"{s['id']}_{hh}.mp4"
        files.append(out)
        if out.exists() and (not only or s["id"] not in only): continue
        if only and s["id"] not in only: continue
        for old in chunks.glob(f"{s['id']}_*.mp4"): old.unlink()
        ok = False
        for attempt, cc in enumerate([conc, "1", "1"]):   # reintentos con menos pestañas (memoria / arranque en frío)
            cmd = ["npx", "remotion", "render", "build", "GeoDoc", str(out), f"--props={props}", f"--frames={f0}-{f1}", "--muted",
                   "--codec=h264", "--crf=16", "--x264-preset=slow", "--pixel-format=yuv420p", "--color-space=bt709", "--gl=swangle",
                   f"--concurrency={cc}", f"--scale={scale}", "--log=error", "--timeout=600000"]
            if br: cmd.append(f"--browser-executable={br}")
            if run(cmd) == 0: ok = True; break
            print(f"reintento {attempt + 1} de {s['id']}", flush=True)
        if not ok: print(f"ERROR al renderizar {s['id']} (se sigue con las demás)"); failed = True
    if "--chunks-only" in a:
        print("trozos listos" + (" (con fallos)" if failed else "")); sys.exit(4 if failed else 0)
    missing = [f for f in files if not f.exists()]
    if missing: print("Faltan trozos:", [m.name for m in missing]); sys.exit(3)
    lst = chunks / "list.txt"; lst.write_text("".join(f"file '{f.name}'\n" for f in files))
    video = ROOT / "out" / name / "video_noaudio.mp4"
    if run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(video)]): sys.exit(4)
    audio = ROOT / "public" / (sb["meta"].get("mix") or sb["meta"]["narration"])
    title = re.sub(r'[\\/:*?"<>|]+', "", sb["meta"]["title"]).strip() or name
    final = ROOT / "out" / name / f"{title}.mp4"
    if run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(audio), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
            "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-shortest", "-movflags", "+faststart",
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", str(final)]): sys.exit(5)
    p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_entries",
                                   "stream=codec_name,width,height,r_frame_rate,nb_read_packets,sample_rate,color_space:format=duration",
                                   "-of", "json", str(final)], capture_output=True, text=True).stdout)
    print(json.dumps(p, indent=1))
    v = next(s for s in p["streams"] if s["codec_name"] == "h264")
    print(f"OK {final}  {v['width']}x{v['height']} @ {v['r_frame_rate']}  frames={v.get('nb_read_packets')} (esperados {total})  dur={p['format']['duration']}")

if __name__ == "__main__":
    main(sys.argv[1:])
