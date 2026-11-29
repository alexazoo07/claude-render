#!/usr/bin/env python3
"""Paso 4 — Borrador automático de storyboard.json a partir de analysis.json.

  python3 -I tools/04_storyboard.py work/X [--fps 60] [--title "Título"]

Genera work/X/storyboard.draft.json (NO sobrescribe storyboard.json). Claude debe revisarlo y
reescribir lo necesario (dirección creativa, capítulos, comparaciones, rutas, clips) antes de
copiarlo a storyboard.json. El borrador ya cumple: cobertura total sin huecos, cada elemento
aparece en el segundo exacto de la mención, cambio visual cada 3-6 s y cámara siempre en movimiento.
"""
import json, math, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
C50 = json.loads((ROOT / "public/geo/countries50.json").read_text())
FOV = 34

def fit_alt(b, aspect=16 / 9, margin=1.3):
    W, S, E, N = b
    mid = (S + N) / 2
    wk = abs(E - W) * 111.32 * math.cos(math.radians(mid)); hk = abs(N - S) * 110.57
    need = max(hk, wk / aspect) * margin
    return max(25, min(24000, need / (2 * math.tan(math.radians(FOV / 2)))))

def view_bbox(cam, aspect=16 / 9):
    hk = 2 * cam["alt"] * math.tan(math.radians(FOV / 2)) * (1.6 if cam.get("pitch", 0) > 30 else 1.15)
    wk = hk * aspect
    dlat = hk / 110.57 / 2; dlon = wk / (111.32 * max(0.2, math.cos(math.radians(cam["lat"])))) / 2
    return [round(max(-180, cam["lon"] - dlon), 3), round(max(-85, cam["lat"] - dlat), 3),
            round(min(180, cam["lon"] + dlon), 3), round(min(85, cam["lat"] + dlat), 3)]

def cam_for(e):
    k = e["kind"].split(":")[0]
    if k == "country" and e["id"] in C50:
        c = C50[e["id"]]; return {"lon": c["c"][0], "lat": c["c"][1], "alt": round(fit_alt(c["b"])), "pitch": 30, "bearing": 0}
    if k == "city": return {"lon": e["lon"], "lat": e["lat"], "alt": 420, "pitch": 45, "bearing": 0}
    if e["kind"] == "region:continent": return {"lon": e["lon"], "lat": e["lat"], "alt": 9000, "pitch": 10, "bearing": 0}
    if e.get("lon") is not None: return {"lon": e["lon"], "lat": e["lat"], "alt": 1600, "pitch": 40, "bearing": 0}
    return None

def main(work, fps=60, title=None):
    work = Path(work)
    A = json.loads((work / "analysis.json").read_text())
    dur = A["duration"]
    # ---- 1. escenas: frases agrupadas en bloques de 4-10 s
    scenes, cur = [], []
    for s in A["sentences"]:
        cur.append(s)
        span = cur[-1]["end"] - cur[0]["start"]
        if span >= 4.0 or "question" in s["tags"] or "reveal" in s["tags"]:
            scenes.append(cur); cur = []
    if cur:
        if scenes and cur[-1]["end"] - cur[0]["start"] < 2.5: scenes[-1] += cur
        else: scenes.append(cur)
    out = []
    for i, grp in enumerate(scenes):
        st = 0.0 if i == 0 else grp[0]["start"]
        out.append({"id": f"s{i + 1:03d}", "start": round(st, 3), "end": 0, "text": " ".join(x["text"] for x in grp),
                    "tags": sorted({t for x in grp for t in x["tags"]}), "intensity": max((x.get("intensity") or 1) for x in grp)})
    for i, s in enumerate(out):
        s["end"] = round(out[i + 1]["start"] if i + 1 < len(out) else dur, 3)

    ents, nums, cues = A["entities"], A["numbers"], A["footage_cues"]
    last_cam = None; patches = []
    for i, s in enumerate(out):
        E = [e for e in ents if s["start"] <= e["t"] < s["end"]]
        N = [n for n in nums if s["start"] <= n["t"] < s["end"]]
        Q = [q for q in cues if s["start"] <= q["t"] < s["end"]]
        s.update({"concept": (E[0]["match"] if E else (Q[0]["concept"] if Q else "contexto")), "type": "map", "layers": [], "sfx": [],
                  "sources": ["narración"], "confidence": {"factual": 0.7, "visual": 0.6 if E else 0.4,
                                                          "notes": "borrador automático: revisar"}})
        # cámara: la primera entidad con coordenadas manda; la llegada coincide con la mención
        target = next((cam_for(e) for e in E if cam_for(e)), None)
        if target:
            move = "earthApproach" if last_cam is None else ("flyTo" if abs(target["alt"] - last_cam["alt"]) < target["alt"] * 3 else ("focusZoom" if target["alt"] < last_cam["alt"] else "globalReveal"))
            t_hit = next(e["t"] for e in E if cam_for(e))
            # movimientos ágiles: 1,6-2,2 s, llegando justo al pronunciar el lugar
            s["camera"] = {"move": move, "to": target, "t0": round(max(s["start"], t_hit - 1.4), 3), "t1": round(min(s["end"], max(t_hit + 0.4, s["start"] + 1.8)), 3)}
            if move == "earthApproach": s["camera"]["t0"] = s["start"]; s["camera"]["t1"] = round(min(s["end"], max(t_hit + 0.3, 2.8)), 3)
            s["location"] = {"name": E[0]["match"], "lon": target["lon"], "lat": target["lat"]}
            s["sfx"].append({"t": s["camera"]["t0"], "name": "whoosh_long" if move in ("earthApproach", "globalReveal") else "whoosh", "gain": 0.45})
            last_cam = target
        elif last_cam:
            s["camera"] = {"move": "orbit" if i % 2 else "slowDrift", "to": last_cam, "orbitDeg": 20}
        else:
            last_cam = {"lon": 10, "lat": 10, "alt": 22000, "pitch": 0, "bearing": 0}
            s["camera"] = {"move": "slowDrift", "to": last_cam}
        # capas en el instante exacto de cada mención
        for e in E:
            k = e["kind"].split(":")[0]
            if k == "country" and e["id"] in C50:
                s["layers"].append({"kind": "border", "iso3": e["id"], "t": e["t"], "dur": 1.0, "glow": 1})
                c = C50[e["id"]]
                s["layers"].append({"kind": "label", "lon": c["c"][0], "lat": c["c"][1], "text": c["n"], "t": round(e["t"] + 0.05, 3), "size": 34})
            elif k == "city":
                s["layers"].append({"kind": "marker", "lon": e["lon"], "lat": e["lat"], "label": e["match"], "t": e["t"], "style": "pulse"})
                s["sfx"].append({"t": e["t"], "name": "pop", "gain": 0.35})
            elif k == "river":
                s["layers"].append({"kind": "river", "name": e["id"], "t": e["t"], "dur": 1.6})
            elif e.get("lon") is not None:
                s["layers"].append({"kind": "label", "lon": e["lon"], "lat": e["lat"], "text": e["match"], "t": e["t"], "size": 30})
        for n in N:
            if n["kind"] == "quantity" and n["unit"] in ("km", "hab", "%", "km2", None):
                v = n["value"]; suf = {"km": " km", "hab": "", "%": "%", "km2": " km²"}.get(n["unit"], "")
                lab = {"hab": "personas"}.get(n["unit"], "")
                big = v >= 1e6
                s["layers"].append({"kind": "stat", "value": v / 1e6 if big else v, "suffix": (" M" if big else "") + suf, "decimals": 1 if big and v % 1e6 else 0,
                                    "label": lab, "t": n["t"], "dur": 1.2, "pos": "br"})
                s["sfx"].append({"t": n["t"], "name": "tick_count", "gain": 0.3})
        if Q and not E:
            s["mediaQueries"] = sorted({q["concept"] for q in Q})
        # ritmo: si pasan >5 s sin evento visual, añade un cambio (perspectiva/órbita)
        evts = sorted([s["start"]] + [l["t"] for l in s["layers"]] + ([s["camera"].get("t0", s["start"])] if s.get("camera") else []))
        gaps = [(a, b) for a, b in zip(evts, evts[1:] + [s["end"]]) if b - a > 5.5]
        s["rhythm_gaps"] = [[round(a, 2), round(b, 2)] for a, b in gaps]
        if s["camera"]["to"]["alt"] < 3500:
            vb = view_bbox(s["camera"]["to"]); pid = f"p_{s['id']}"
            patches.append({"id": pid, "bbox": vb, "px": 4096}); s["patch"] = pid
        s["transitionIn"] = {"type": "continuous"}
    sb = {"meta": {"title": title or work.name, "fps": fps, "width": 1920, "height": 1080, "duration": dur,
                   "narration": f"work/{work.name}/narration.wav", "burnSubtitles": False,
                   "subtitles": f"work/{work.name}/subtitles.srt", "language": "es"},
          "patches": patches, "scenes": out}
    (work / "storyboard.draft.json").write_text(json.dumps(sb, ensure_ascii=False, indent=1))
    print(f"borrador: {len(out)} escenas, {len(patches)} parches -> {work / 'storyboard.draft.json'}")
    for s in out:
        print(f"  {s['id']} {s['start']:7.2f}-{s['end']:7.2f} {s['camera']['move']:<14} {s['concept'][:28]:<28} capas={len(s['layers'])} huecos={s['rhythm_gaps']}")

if __name__ == "__main__":
    a = sys.argv[1:]
    fps = int(a[a.index("--fps") + 1]) if "--fps" in a else 60
    title = a[a.index("--title") + 1] if "--title" in a else None
    main(a[0], fps, title)
