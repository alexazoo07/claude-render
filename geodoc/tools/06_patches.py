#!/usr/bin/env python3
"""Paso 6 — Calcula y genera las texturas de alta resolución que necesita cada escena cercana.

  python3 -I tools/06_patches.py public/work/X [--px 4096] [--dry]

Para cada escena cuyo encuadre final (o inicial) baje de 3500 km de altitud calcula el área visible
(con margen por la inclinación), reutiliza parches existentes que ya la cubran y genera los nuevos
con 02_textures.py. Actualiza `patches` y `scene.patch` en storyboard.json.
"""
import json, math, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FOV = 34

def view_bbox(c):
    p = c.get("pitch", 0)
    # huella cercana al centro (lo lejano hacia el horizonte se ve pequeño: basta la textura global)
    hk = 2 * c["alt"] * math.tan(math.radians(FOV / 2)) * (1.35 + 0.6 * math.sin(math.radians(p)))
    wk = hk * 16 / 9 * 1.15
    dlat = hk / 110.57 / 2; dlon = wk / (111.32 * max(0.2, math.cos(math.radians(c["lat"])))) / 2
    b = c.get("bearing", 0)
    if abs(b) > 10: dlat = dlon = max(dlat, dlon)
    dlon = min(dlon, 34); dlat = min(dlat, 19)   # tope: un parche enorme pierde la resolución que justifica tenerlo
    return [c["lon"] - dlon, c["lat"] - dlat, c["lon"] + dlon, c["lat"] + dlat]

def union(a, b): return [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]
def covers(a, b): return a[0] <= b[0] and a[1] <= b[1] and a[2] >= b[2] and a[3] >= b[3]

def main(a):
    work = Path(a[0]); px = int(a[a.index("--px") + 1]) if "--px" in a else 6144
    until = float(a[a.index("--until") + 1]) if "--until" in a else 1e9   # solo escenas que empiezan antes de T
    sb = json.loads((work / "storyboard.json").read_text())
    patches = {}   # se recalculan siempre desde las cámaras actuales
    last = None
    for s in sb["scenes"]:
        cam = s.get("camera")
        if not cam: continue
        to = {"pitch": 0, "bearing": 0, **cam["to"]}
        fr = {"pitch": 0, "bearing": 0, **(cam.get("from") or last or to)}
        boxes = [view_bbox(c) for c in (fr, to) if c["alt"] < 5000]
        if cam.get("route"):
            xs = [p[0] for p in cam["route"]]; ys = [p[1] for p in cam["route"]]
            boxes.append([min(xs) - 1, min(ys) - 1, max(xs) + 1, max(ys) + 1])
        last = to
        if not boxes or to["alt"] >= 5000: s.pop("patch", None); continue
        bb = boxes[0]
        for x in boxes[1:]: bb = union(bb, x)
        # evita parches enormes (pierden resolución): si es mayor de 40°, solo el encuadre final
        if bb[2] - bb[0] > 40 or bb[3] - bb[1] > 30: bb = view_bbox(to)
        bb = [round(max(-180, bb[0]), 3), round(max(-85, bb[1]), 3), round(min(180, bb[2]), 3), round(min(85, bb[3]), 3)]
        reuse = next((pid for pid, p in patches.items() if covers(p["bbox"], bb) and (p["bbox"][2] - p["bbox"][0]) < (bb[2] - bb[0]) * 1.8), None)
        if reuse: s["patch"] = reuse; continue
        pid = f"{work.name}_{s['id']}"; patches[pid] = {"id": pid, "bbox": bb, "px": px}; s["patch"] = pid
    sb["patches"] = list(patches.values())
    (work / "storyboard.json").write_text(json.dumps(sb, ensure_ascii=False, indent=1))
    used = {s.get("patch") for s in sb["scenes"]}
    pj = ROOT / "public/patches/patches.json"
    built = json.loads(pj.read_text()) if pj.exists() else {}
    for p in sb["patches"]:
        if p["id"] not in used: continue
        if min((s["start"] for s in sb["scenes"] if s.get("patch") == p["id"]), default=1e9) > until: continue
        f = ROOT / f"public/patches/{p['id']}.jpg"
        same = f.exists() and built.get(p["id"], {}).get("bbox") == p["bbox"] and (os.environ.get("S2") != "1" or built.get(p["id"], {}).get("src") == "s2")
        print(p["id"], p["bbox"], "existe" if same else "nuevo/cambiado")
        if "--dry" in a or same: continue
        subprocess.run([sys.executable, "-I", str(ROOT / "tools/02_textures.py"), "patch", p["id"], *map(str, p["bbox"]), str(p.get("px", px))], check=True)

if __name__ == "__main__":
    main(sys.argv[1:])
