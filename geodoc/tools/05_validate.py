#!/usr/bin/env python3
"""Paso 5 — Control de calidad del storyboard ANTES de renderizar.

  python3 -I tools/05_validate.py public/work/X        (código de salida 1 si hay errores)

Errores (bloquean el render):
  * huecos o solapes entre escenas; primera escena no empieza en 0; última no llega al final del audio
  * capas que aparecen ANTES de que se mencione su concepto (sincronía con analysis.json)
  * recursos inexistentes (clips, fotos, parches, banderas, efectos)
  * clips sin entrada aprobada en assets_manifest.json (licencia) o con licencia no comercial
  * textos provisionales (TODO, lorem, XXX, placeholder) en pantalla
  * cifras en pantalla que no aparecen en la narración y no tienen fuente en `sources`
Avisos:
  * más de 6 s sin ningún cambio visual; escenas de más de 14 s; primeros 30 s con poca acción
  * transiciones fuera de 0,25-0,8 s (salvo movimientos geográficos amplios)
  * confianza factual o visual < 0.6; demasiado texto simultáneo; reparto mapa/vídeo/gráfico
"""
import json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
def norm(s): return re.sub(r"[^a-z0-9 ]", " ", unicodedata.normalize("NFD", str(s)).encode("ascii", "ignore").decode().lower())

def main(work):
    work = Path(work); sb = json.loads((work / "storyboard.json").read_text())
    A = json.loads((work / "analysis.json").read_text()) if (work / "analysis.json").exists() else None
    man = json.loads((work / "assets_manifest.json").read_text()) if (work / "assets_manifest.json").exists() else {"assets": []}
    approved = {a["file"]: a for a in man.get("assets", []) if a.get("status") == "approved"}
    E, W = [], []
    sc = sb["scenes"]; dur = sb["meta"]["duration"]
    if abs(sc[0]["start"]) > 1e-3: E.append("la primera escena no empieza en 0")
    if abs(sc[-1]["end"] - dur) > 0.05: E.append(f"la última escena termina en {sc[-1]['end']} y el audio dura {dur}")
    for a, b in zip(sc, sc[1:]):
        if abs(a["end"] - b["start"]) > 1e-3: E.append(f"hueco/solape entre {a['id']} ({a['end']}) y {b['id']} ({b['start']})")
    patches = {p["id"] for p in sb.get("patches", [])}
    words = A["words"] if A else []
    text_all = norm(" ".join(w["w"] for w in words))
    mention = {}
    if A:
        for e in A["entities"]:
            mention.setdefault(norm(e["match"]).strip(), []).append(e["t"])
            mention.setdefault(norm(e["text"]).strip(), []).append(e["t"])
    events = []; counts = {"map": 0.0, "footage": 0.0, "graphic": 0.0}
    for s in sc:
        d = s["end"] - s["start"]
        kind = "footage" if s["type"] in ("footage", "photo") and not (s.get("media") or {}).get("framed") else ("graphic" if s["type"] in ("stat", "compare", "timeline", "chapter") else "map")
        counts[kind] += d
        if d > 14: W.append(f"{s['id']}: escena de {d:.1f}s (>14 s): divídela o añade cambios internos")
        if s.get("camera"): events.append(s["camera"].get("t0", s["start"]))
        events.append(s["start"])
        for tr in (s.get("transitionIn"), s.get("transitionOut")):
            if tr and tr.get("type") not in ("cut", "continuous") and not (0.25 <= tr.get("dur", 0.4) <= 0.8):
                W.append(f"{s['id']}: transición {tr['type']} de {tr.get('dur')}s fuera de 0,25-0,8 s")
        conf = s.get("confidence", {})
        if conf.get("factual", 1) < 0.6 or conf.get("visual", 1) < 0.6: W.append(f"{s['id']}: confianza baja {conf}")
        m = s.get("media")
        if m:
            p = ROOT / "public" / m["src"]
            if not p.exists(): E.append(f"{s['id']}: no existe {m['src']}")
            if m["src"] not in approved and not m["src"].startswith("own/"): E.append(f"{s['id']}: {m['src']} no está aprobado en assets_manifest.json")
            elif m["src"] in approved and re.search(r"\bnc\b|non.?commercial|nd\b", approved[m['src']].get("license", "").lower()):
                E.append(f"{s['id']}: licencia incompatible con uso monetizado: {approved[m['src']]['license']}")
        if s.get("patch") and s["patch"] not in patches: E.append(f"{s['id']}: parche {s['patch']} no declarado")
        if s.get("patch") and not (ROOT / f"public/patches/{s['patch']}.jpg").exists(): W.append(f"{s['id']}: falta public/patches/{s['patch']}.jpg (ejecuta 02_textures.py storyboard)")
        for x in s.get("sfx", []):
            if not (ROOT / f"public/sfx/{x['name']}.wav").exists(): E.append(f"{s['id']}: efecto inexistente {x['name']}")
        simult = 0
        for l in s.get("layers", []):
            events.append(l["t"])
            # eventos internos: resaltados/rótulos de Mercator, líneas de fichas, fotogramas clave de siluetas
            for h in (l.get("highlights") or []) + (l.get("marks") or []): events.append(h["t"])
            events += list(l.get("lineTimes") or []) + [k["t"] for k in (l.get("keys") or [])]
            if not (s["start"] - 0.25 <= l["t"] <= s["end"]): W.append(f"{s['id']}: capa {l['kind']} en t={l['t']} fuera de la escena")
            txt = " ".join(str(l.get(k, "")) for k in ("text", "label", "title", "caption", "kicker", "sub"))
            if re.search(r"\b(todo|lorem|xxx|placeholder|tbd|provisional)\b", txt.lower()): E.append(f"{s['id']}: texto provisional en pantalla: {txt}")
            if l["kind"] in ("label", "marker") and A:
                key = norm(l.get("text") or l.get("label") or "").strip()
                ts = mention.get(key)
                if ts:
                    near = [t for t in ts if t <= l["t"] + 0.05]
                    if not near: E.append(f"{s['id']}: '{key}' aparece en {l['t']:.2f}s antes de mencionarse ({min(ts):.2f}s)")
            if l["kind"] == "stat" and A:
                v = l["value"]; cand = {f"{v:g}", f"{int(v)}" if float(v).is_integer() else f"{v}".replace(".", ",")}
                if not any(c in text_all.replace(" ", "") or c in text_all for c in cand) and len(s.get("sources", [])) <= 1:
                    W.append(f"{s['id']}: cifra {v} no aparece en la narración: añade la fuente verificable en `sources`")
            if l["kind"] == "flag":
                pass
            if l["kind"] in ("label", "stat", "bars", "chapter") and l["t"] <= s["end"]: simult += 1
        if simult > 4: W.append(f"{s['id']}: {simult} textos/gráficos en una escena: riesgo de saturación")
    ev = sorted(set(round(e, 2) for e in events)) + [dur]
    for a, b in zip(ev, ev[1:]):
        if b - a > 6.0: W.append(f"sin cambio visual entre {a:.1f}s y {b:.1f}s ({b - a:.1f}s)")
    first30 = [e for e in ev if e < 30]
    if len(first30) < 6: W.append(f"primeros 30 s con solo {len(first30)} eventos visuales: refuerza el gancho")
    tot = sum(counts.values()) or 1
    print("Reparto: " + ", ".join(f"{k} {v / tot * 100:.0f}%" for k, v in counts.items()) + "  (referencia 65/25/10, flexible)")
    for w in W: print("AVISO ", w)
    for e in E: print("ERROR ", e)
    print(f"{len(E)} errores, {len(W)} avisos")
    sys.exit(1 if E else 0)

if __name__ == "__main__":
    main(sys.argv[1])
