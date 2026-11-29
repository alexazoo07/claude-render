#!/usr/bin/env python3
"""Paso 8 — Render por escenas con caché + montaje final.

  python3 -I tools/08_render.py public/work/X [--fps 30] [--uhd] [--only s004,s005] [--concurrency 2] [--scale 1]
                                [--shard i/N --chunks-only] [--adopt]   (reparto entre máquinas en GitHub Actions)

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

def run(cmd, timeout=None):
    print("$", " ".join(cmd)[:220], flush=True)
    try: return subprocess.run(cmd, timeout=timeout).returncode
    except subprocess.TimeoutExpired:
        print("  (tiempo agotado: se aborta este intento)", flush=True)
        subprocess.run(["pkill", "-9", "-f", "chrome-headless-shell.real"]); return 124

ENC = ["-c:v", "libx264", "-crf", "16", "-preset", "medium", "-profile:v", "high", "-color_primaries", "bt709",
       "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv", "-video_track_timescale", "90000"]

def split_render(base, out, f0, f1, props, br, scale, conc, head=30):
    """Plan B: el navegador puede caer en los primeros fotogramas de una escena que entra desde un vídeo real
    (transición vídeo->globo). Esos fotogramas se hacen uno a uno con `remotion still` y el resto con render."""
    tmp = out.parent / f"_split_{out.stem}"; subprocess.run(["rm", "-rf", str(tmp)]); tmp.mkdir()
    h1 = min(f1, f0 + head - 1)
    for f in range(f0, h1 + 1):
        cmd = ["npx", "remotion", "still", "build", "GeoDoc", str(tmp / f"{f}.png"), f"--frame={f}", f"--props={props}",
               "--gl=swangle", "--image-format=png", f"--scale={scale}", "--log=error"] + ([f"--browser-executable={br}"] if br else [])
        if run(cmd, timeout=300): return False
    a = tmp / "a.mp4"
    if run(["ffmpeg", "-v", "error", "-y", "-framerate", str(base), "-start_number", str(f0), "-i", str(tmp / "%d.png"),
            "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"] + ENC + [str(a)]): return False
    parts = [a]
    if h1 < f1:
        b = tmp / "b.mp4"
        cmd = ["npx", "remotion", "render", "build", "GeoDoc", str(b), f"--props={props}", f"--frames={h1 + 1}-{f1}", "--muted",
               "--codec=h264", "--crf=16", "--x264-preset=medium", "--pixel-format=yuv420p", "--color-space=bt709", "--gl=swangle",
               f"--concurrency={conc}", f"--scale={scale}", "--log=error", "--timeout=120000"] + ([f"--browser-executable={br}"] if br else [])
        if run(cmd, timeout=(f1 - h1) * 6 + 300): return False
        parts.append(b)
    (tmp / "l.txt").write_text("".join(f"file '{x}'\n" for x in parts))
    if run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "l.txt"), "-c", "copy", str(out)]): return False
    subprocess.run(["rm", "-rf", str(tmp)]); return True

SEG = 120   # fotogramas por proceso de navegador: Chrome (GL por software) acumula memoria en escenas largas

def render_range(out, a, b, props, br, scale, conc, to):
    cmd = ["npx", "remotion", "render", "build", "GeoDoc", str(out), f"--props={props}", f"--frames={a}-{b}", "--muted",
           "--codec=h264", "--crf=16", "--x264-preset=medium", "--pixel-format=yuv420p", "--color-space=bt709", "--gl=swangle",
           f"--concurrency={conc}", f"--scale={scale}", "--log=error", f"--timeout={to}"] + ([f"--browser-executable={br}"] if br else [])
    return run(cmd, timeout=(b - a + 1) * 6 + 300) == 0

def render_scene(fps, out, f0, f1, props, br, scale, conc, sid):
    n = f1 - f0 + 1
    if n <= SEG + 40:
        for cc in [conc, "1"]:
            if render_range(out, f0, f1, props, br, scale, cc, 600000): return True
            print(f"reintento de {sid}", flush=True)
            if n > 40:   # trozo más pequeño = el navegador se reinicia antes de agotar la memoria
                h = f0 + n // 2
                tmp = out.parent / f"_half_{out.stem}"; tmp.mkdir(exist_ok=True)
                pa, pb = tmp / "a.mp4", tmp / "b.mp4"
                if (pa.exists() or render_scene(fps, pa, f0, h - 1, props, br, scale, conc, sid + "a")) and \
                   render_scene(fps, pb, h, f1, props, br, scale, conc, sid + "b"):
                    (tmp / "l.txt").write_text(f"file '{pa}'\nfile '{pb}'\n")
                    if not run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "l.txt"), "-c", "copy", str(out)]):
                        subprocess.run(["rm", "-rf", str(tmp)]); return True
                return False
        print(f"plan B (fotogramas sueltos al inicio) para {sid}", flush=True)
        return split_render(fps, out, f0, f1, props, br, scale, "1")
    k = -(-n // SEG); step = -(-n // k)
    tmp = out.parent / f"_seg_{out.stem}"; tmp.mkdir(exist_ok=True); parts = []
    for j in range(k):
        a, b = f0 + j * step, min(f1, f0 + (j + 1) * step - 1)
        part = tmp / f"p{j:02d}_{a}_{b}.mp4"; parts.append(part)
        if part.exists(): continue
        if not render_scene(fps, part, a, b, props, br, scale, conc, f"{sid}[{j}]"): return False
    (tmp / "l.txt").write_text("".join(f"file '{x}'\n" for x in parts))
    if run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "l.txt"), "-c", "copy", str(out)]): return False
    subprocess.run(["rm", "-rf", str(tmp)]); return True

def main(a):
    work = Path(a[0]); name = work.name
    sb = json.loads((work / "storyboard.json").read_text())
    fps = int(a[a.index("--fps") + 1]) if "--fps" in a else sb["meta"]["fps"]
    conc = a[a.index("--concurrency") + 1] if "--concurrency" in a else str(max(1, (os.cpu_count() or 2) // 2))
    scale = "2" if "--uhd" in a else (a[a.index("--scale") + 1] if "--scale" in a else "1")
    only = set(a[a.index("--only") + 1].split(",")) if "--only" in a else None
    shard = tuple(map(int, a[a.index("--shard") + 1].split("/"))) if "--shard" in a else None   # i/N (nube)
    if shard: only = {s["id"] for k, s in enumerate([x for x in sb["scenes"] if "--until" not in a or x["start"] < float(a[a.index("--until") + 1])]) if k % shard[1] == shard[0]}
    if fps != sb["meta"]["fps"]:
        sb["meta"]["fps"] = fps
    props = ROOT / "out" / name / "props.json"; props.parent.mkdir(parents=True, exist_ok=True)
    props.write_text(json.dumps({"storyboard": sb}, ensure_ascii=False))
    chunks = ROOT / "out" / name / f"chunks_{fps}_{scale}"; chunks.mkdir(parents=True, exist_ok=True)
    br = os.environ.get("BR", "")
    sh = src_hash(); sc = sb["scenes"]; total = round(sb["meta"]["duration"] * fps)
    if "--until" in a:   # solo un tramo inicial (pruebas / entregas parciales)
        T = float(a[a.index("--until") + 1]); keep = [s for s in sc if s["start"] < T]
        total = round(keep[-1]["end"] * fps); sc = keep
    files = []
    failed = False
    for i, s in enumerate(sc):
        f0 = round(s["start"] * fps); f1 = (round(sc[i + 1]["start"] * fps) if i + 1 < len(sc) else total) - 1
        if f1 < f0: continue
        key = json.dumps([s, sc[i - 1] if i else None, sc[i + 1] if i + 1 < len(sc) else None, sb["meta"], sb.get("patches"), sh, fps, scale], sort_keys=True)
        hh = hashlib.sha1(key.encode()).hexdigest()[:10]
        out = chunks / f"{s['id']}_{hh}.mp4"
        files.append(out)
        if "--adopt" in a and not out.exists():   # conserva trozos ya hechos tras un cambio menor de código
            prev = [p for p in chunks.glob(f"{s['id']}_*.mp4")]
            if prev: prev[0].rename(out)
        if out.exists() and (not only or s["id"] not in only): continue
        if only and s["id"] not in only: continue
        for old in chunks.glob(f"{s['id']}_*.mp4"): old.unlink()
        ok = render_scene(fps, out, f0, f1, props, br, scale, conc, s["id"])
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
            "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-t", f"{total / fps:.3f}", "-movflags", "+faststart",
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", str(final)]): sys.exit(5)
    p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_entries",
                                   "stream=codec_name,width,height,r_frame_rate,nb_read_packets,sample_rate,color_space:format=duration",
                                   "-of", "json", str(final)], capture_output=True, text=True).stdout)
    print(json.dumps(p, indent=1))
    v = next(s for s in p["streams"] if s["codec_name"] == "h264")
    print(f"OK {final}  {v['width']}x{v['height']} @ {v['r_frame_rate']}  frames={v.get('nb_read_packets')} (esperados {total})  dur={p['format']['duration']}")

if __name__ == "__main__":
    main(sys.argv[1:])
