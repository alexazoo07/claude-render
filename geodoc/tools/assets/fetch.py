#!/usr/bin/env python3
"""Descarga, verifica y normaliza los recursos APROBADOS por Claude tras revisar las hojas de contacto.

  python3 -I tools/assets/fetch.py public/work/X s007=pexels:123456 s012=wikimedia:"File:Namib.webm"[@12.5]

  @segundos (opcional) = punto de inicio elegido; si no se indica se elige el tramo más estable/nítido.
Para cada aprobación:
  1. descarga por la URL autorizada del proveedor -> public/assets/raw/
  2. ffprobe: se puede reproducir, duración, resolución
  3. elige el tramo (sin cortes de plano, mayor nitidez) y recorta duración de escena + 1 s
  4. adapta a 16:9 1920x1080 (o 3840x2160 con --uhd), fps del proyecto, H.264 CRF 16, Rec.709, SIN audio
  5. corrección de color moderada (contraste/saturación suaves) para casar con el estilo
  6. registra en assets_manifest.json y credits.txt; actualiza la escena (media.src, type=footage)
Nunca marca como descargado algo que no lo está: si falla, lo informa y la escena se queda con su
alternativa (foto, imagen satelital, animación geográfica).
"""
import datetime, json, re, subprocess, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
UA = "GeoCinematicDocumentary/1.0"

def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:format=duration",
                        "-of", "json", str(p)], capture_output=True, text=True)
    d = json.loads(r.stdout or "{}"); st = (d.get("streams") or [{}])[0]
    return {"w": st.get("width"), "h": st.get("height"), "fps": st.get("r_frame_rate"), "dur": float(d.get("format", {}).get("duration", 0) or 0)}

def best_start(p, dur, need):
    if dur <= need + 0.5: return 0.0
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(p), "-vf", "scale=320:-1,select='gt(scene,0.3)',showinfo", "-an", "-f", "null", "-"], capture_output=True, text=True)
    cuts = [0.0] + [float(x) for x in re.findall(r"pts_time:([\d.]+)", r.stderr)] + [dur]
    spans = [(a, b) for a, b in zip(cuts, cuts[1:]) if b - a >= need]
    if not spans: return max(0.0, min(dur - need, 0.5))
    a, b = max(spans, key=lambda x: x[1] - x[0])
    return round(a + min(1.0, (b - a - need) / 2), 2)  # evita el primer segundo (a menudo inestable)

def main(a):
    work = Path(a[0]); uhd = "--uhd" in a
    sb = json.loads((work / "storyboard.json").read_text()); fps = sb["meta"]["fps"]
    W, H = (3840, 2160) if uhd else (1920, 1080)
    manp = work / "assets_manifest.json"
    man = json.loads(manp.read_text()) if manp.exists() else {"assets": []}
    scenes = {s["id"]: s for s in sb["scenes"]}
    for arg in a[1:]:
        if "=" not in arg: continue
        sid, ref = arg.split("=", 1); start = None
        ref = ref.replace(":nocap", "")
        if "@" in ref: ref, st = ref.rsplit("@", 1); start = float(st)
        prov, cid = ref.split(":", 1)
        c = None
        # primero en los candidatos de la escena; si no, en los de cualquier otra escena del proyecto
        for cf in [work / f"assets/candidates/{sid}/candidates.json"] + sorted((work / "assets/candidates").glob("*/candidates.json")):
            if not cf.exists(): continue
            c = next((x for x in json.loads(cf.read_text())["candidates"] if x["provider"] == prov and x["id"] == cid), None)
            if c: break
        if not c: print(f"{sid}: candidato {ref} no encontrado"); continue
        s = scenes[sid]; need = s["end"] - s["start"] + 1.0
        raw = ROOT / "public/assets/raw" / f"{prov}_{re.sub(r'[^A-Za-z0-9]+', '_', cid)[:60]}{Path(c['url'].split('?')[0]).suffix or '.mp4'}"
        raw.parent.mkdir(parents=True, exist_ok=True)
        try:
            if not raw.exists():
                req = urllib.request.Request(c["url"], headers={"User-Agent": UA})
                raw.write_bytes(urllib.request.urlopen(req, timeout=120).read())
            info = probe(raw)
            if not info["w"]: raise RuntimeError("no se puede leer el vídeo")
        except Exception as e:
            print(f"{sid}: FALLO al descargar/verificar {ref}: {e} -> la escena mantiene su alternativa"); continue
        ss = start if start is not None else best_start(raw, info["dur"], need)
        out = ROOT / "public/assets/clips" / f"{sid}_{prov}_{re.sub(r'[^A-Za-z0-9]+', '_', cid)[:40]}.mp4"
        out.parent.mkdir(parents=True, exist_ok=True)
        vf = (f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},fps={fps},"
              "eq=contrast=1.04:saturation=1.05:gamma=0.98,format=yuv420p")
        cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-i", str(raw), "-t", str(round(min(need, info['dur'] - ss), 2)), "-an", "-vf", vf,
               "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
               "-movflags", "+faststart", str(out)]
        if subprocess.run(cmd).returncode or not probe(out)["w"]:
            print(f"{sid}: FALLO al normalizar {ref}"); continue
        rel = str(out.relative_to(ROOT / "public"))
        if info["dur"] - ss < need - 0.9: print(f"{sid}: AVISO el clip ({info['dur'] - ss:.1f}s útiles) es más corto que la escena ({need:.1f}s): se congelará el último fotograma; acorta la escena o combina con mapa")
        man["assets"] = [x for x in man["assets"] if x["file"] != rel] + [{
            "file": rel, "original_url": c["url"], "page": c["page"], "author": c["author"], "author_url": c.get("author_url"),
            "platform": prov, "license": c["license"], "license_url": c["license_url"], "downloaded": datetime.date.today().isoformat(),
            "scene": sid, "modifications": f"recorte {ss:.2f}s+{need:.1f}s, reencuadre 16:9 {W}x{H}, {fps} fps, sin audio, corrección de color suave",
            "attribution": f"{c['author']} / {prov.capitalize()} ({c['license']})", "generic": c.get("generic", False), "status": "approved"}]
        s["type"] = "footage"
        s["media"] = {**(s.get("media") or {}), "src": rel, "type": "video", "assetId": f"{prov}:{cid}"}
        if s.get("mediaCaption") and not c.get("generic"): s["media"]["caption"] = s["mediaCaption"]
        if c.get("generic") or ":nocap" in arg: s["media"].pop("caption", None)  # material genérico: nunca rotular como un lugar concreto
        s.setdefault("transitionIn", {"type": "zoomThrough", "dur": 0.5})
        print(f"{sid}: OK {rel} ({info['w']}x{info['h']}, desde {ss}s)")
    manp.write_text(json.dumps(man, ensure_ascii=False, indent=1))
    (work / "storyboard.json").write_text(json.dumps(sb, ensure_ascii=False, indent=1))
    # créditos listos para la descripción de YouTube
    lines = ["CRÉDITOS DE IMÁGENES Y VÍDEO", ""]
    for x in man["assets"]:
        if x.get("status") != "approved": continue
        lines.append(f"• {x['attribution']} — {x['page']}" + (f" — Licencia: {x['license_url']}" if x.get("license_url") else ""))
    lines += ["", "Mapas: Natural Earth (dominio público). Relieve y batimetría: Terrain Tiles en AWS Open Data (Mapzen, datos SRTM/GMTED/ETOPO/NOAA).",
              "Imágenes satelitales: NASA Blue Marble / NASA GIBS (NASA Earth Observatory).",
              "Vídeos de Pexels y Pixabay usados conforme a sus licencias."]
    (work / "credits.txt").write_text("\n".join(lines), encoding="utf-8")
    print("credits.txt actualizado")

if __name__ == "__main__":
    main(sys.argv[1:])
