#!/usr/bin/env python3
"""AssetDiscoveryEngine — búsqueda de vídeos/fotos reales con licencia compatible.

  python3 -I tools/assets/discover.py public/work/X [--only s007,s012] [--per 8]

Para cada escena con `mediaQueries` (búsquedas en inglés, varias alternativas semánticas) o de tipo
footage/photo sin `media`, consulta por orden de prioridad:
  1. Pexels API (PEXELS_API_KEY)        licencia Pexels: uso comercial, sin atribución obligatoria
  2. Pixabay API (PIXABAY_API_KEY)      Pixabay Content License: uso comercial
  3. Wikimedia Commons API              solo CC0 / dominio público / CC BY / CC BY-SA (atribución)
  4. NASA Image and Video Library       material de la NASA (no implica respaldo; sin logotipos NASA)
Puntúa cada candidato (relevancia, exactitud geográfica, resolución, 16:9, duración, licencia,
estabilidad) y crea por escena una hoja de contacto con 3 fotogramas por candidato:
  public/work/X/assets/candidates/<escena>/sheet.jpg  +  candidates.json
Claude DEBE mirar cada hoja antes de aprobar: nunca aceptar un lugar distinto del narrado.
Aprobar: python3 -I tools/assets/fetch.py public/work/X s007=pexels:123456 s012=wikimedia:File:Xxx.webm

Sin internet o sin claves: lo indica y continúa con los proveedores disponibles (o ninguno).
Las respuestas se guardan 24 h en cache/api/ (requisito de Pixabay).
"""
import hashlib, json, os, re, subprocess, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / "cache/api"
UA = "GeoCinematicDocumentary/1.0 (YouTube documentary production; contact via channel)"

def load_env():
    f = ROOT / ".env"
    if f.exists():
        for line in f.read_text().splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1); os.environ.setdefault(k.strip(), v.strip())

def get_json(url, headers=None, ttl=86400):
    key = hashlib.sha1((url + json.dumps(headers or {}, sort_keys=True)).encode()).hexdigest()
    p = CACHE / f"{key}.json"
    if p.exists() and time.time() - p.stat().st_mtime < ttl: return json.loads(p.read_text())
    req = urllib.request.Request(url, headers={"User-Agent": UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=30) as r: data = json.loads(r.read())
    CACHE.mkdir(parents=True, exist_ok=True); p.write_text(json.dumps(data)); return data

def strip_html(s): return re.sub(r"<[^>]+>", "", s or "").strip()

# ------------------------------------------------------------------ proveedores
def pexels(q, per):
    k = os.environ.get("PEXELS_API_KEY")
    if not k: return [], "sin PEXELS_API_KEY"
    qs = urllib.parse.urlencode({"query": q, "orientation": "landscape", "size": "medium", "per_page": per})
    try: d = get_json(f"https://api.pexels.com/videos/search?{qs}", {"Authorization": k})
    except Exception:
        d = get_json(f"https://api.pexels.com/v1/videos/search?{qs}", {"Authorization": k})
    out = []
    for v in d.get("videos", []):
        files = sorted([f for f in v["video_files"] if f.get("width") and f["width"] <= 3840 and f.get("file_type") == "video/mp4"], key=lambda f: -f["width"])
        if not files: continue
        best = next((f for f in files if f["width"] <= 1920 + 1), files[-1]) if os.environ.get("PREFER_4K") != "1" else files[0]
        slug = v["url"].rstrip("/").split("/")[-1]
        sd = sorted([f for f in v["video_files"] if f.get("width")], key=lambda f: f["width"])
        out.append({"provider": "pexels", "id": str(v["id"]), "preview_video": sd[0]["link"] if sd else None, "title": slug.replace("-", " "), "page": v["url"],
                    "url": best["link"], "w": best["width"], "h": best["height"], "dur": v.get("duration"), "thumb": v.get("image"),
                    "author": v["user"]["name"], "author_url": v["user"]["url"], "license": "Pexels License",
                    "license_url": "https://www.pexels.com/license/", "type": "video",
                    "previews": [p["picture"] for p in v.get("video_pictures", [])][::4][:3]})
    return out, None

def pixabay(q, per):
    k = os.environ.get("PIXABAY_API_KEY")
    if not k: return [], "sin PIXABAY_API_KEY"
    qs = urllib.parse.urlencode({"key": k, "q": q[:100], "video_type": "film", "min_width": 1280, "per_page": max(3, per), "safesearch": "true"})
    time.sleep(0.8)   # límite de Pixabay: 100 peticiones / 60 s
    d = get_json(f"https://pixabay.com/api/videos/?{qs}")
    out = []
    for h in d.get("hits", []):
        r = h["videos"].get("large") if os.environ.get("PREFER_4K") == "1" and h["videos"].get("large", {}).get("url") else h["videos"].get("medium")
        if not r or not r.get("url"): continue
        tiny = (h["videos"].get("tiny") or {}).get("url")
        out.append({"provider": "pixabay", "id": str(h["id"]), "preview_video": tiny, "title": h.get("tags", ""), "page": h["pageURL"], "url": r["url"],
                    "w": r["width"], "h": r["height"], "dur": h.get("duration"), "thumb": r.get("thumbnail"),
                    "author": h.get("user"), "author_url": f"https://pixabay.com/users/{h.get('user')}-{h.get('user_id')}/",
                    "license": "Pixabay Content License", "license_url": "https://pixabay.com/service/license-summary/", "type": "video",
                    "previews": [r.get("thumbnail")]})
    return out, None

OK_LIC = re.compile(r"^(cc0|public domain|pd|cc by(-sa)? ?[1-4]\.0|cc by(-sa)?$|attribution)", re.I)
def wikimedia(q, per, media="video"):
    qs = urllib.parse.urlencode({"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6,
                                 "gsrsearch": (f"filetype:video {q}" if media == "video" else f"filetype:bitmap {q}"), "gsrlimit": per,
                                 "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata|mediatype", "iiurlwidth": 640})
    time.sleep(1.5)   # Wikimedia limita la frecuencia (429)
    d = get_json(f"https://commons.wikimedia.org/w/api.php?{qs}")
    out = []
    for pg in (d.get("query", {}).get("pages", {}) or {}).values():
        ii = (pg.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        lic = strip_html(md.get("LicenseShortName", {}).get("value", ""))
        if not OK_LIC.search(lic) or re.search(r"\bNC\b|ND\b|non-?commercial", lic, re.I): continue
        out.append({"provider": "wikimedia", "id": pg["title"], "title": pg["title"].replace("File:", "") + " " + strip_html(md.get("ImageDescription", {}).get("value", ""))[:200],
                    "page": ii.get("descriptionurl"), "url": ii.get("url"), "w": ii.get("width"), "h": ii.get("height"),
                    "dur": float(ii.get("duration") or 0) or None, "thumb": ii.get("thumburl"),
                    "author": strip_html(md.get("Artist", {}).get("value", "")) or "Wikimedia Commons", "author_url": ii.get("descriptionurl"),
                    "license": lic, "license_url": md.get("LicenseUrl", {}).get("value", ""), "type": "video" if media == "video" else "photo",
                    "attribution_required": not re.search(r"cc0|public domain|^pd", lic, re.I), "previews": [ii.get("thumburl")]})
    return out, None

def nasa(q, per):
    qs = urllib.parse.urlencode({"q": q, "media_type": "video", "page_size": per})
    d = get_json(f"https://images-api.nasa.gov/search?{qs}")
    out = []
    for it in d.get("collection", {}).get("items", [])[:per]:
        m = it["data"][0]; nid = m["nasa_id"]
        try: files = get_json(f"https://images-api.nasa.gov/asset/{urllib.parse.quote(nid)}")["collection"]["items"]
        except Exception: continue
        mp4 = [f["href"] for f in files if f["href"].lower().endswith(".mp4")]
        pick = next((u for u in mp4 if "~large" in u), None) or next((u for u in mp4 if "~orig" in u), None) or (mp4[0] if mp4 else None)
        if not pick: continue
        thumb = next((l["href"] for l in it.get("links", []) if l.get("render") == "image"), None)
        out.append({"provider": "nasa", "id": nid, "title": m.get("title", "") + " " + (m.get("description", "") or "")[:200], "page": f"https://images.nasa.gov/details/{nid}",
                    "url": pick.replace("http://", "https://"), "w": None, "h": None, "dur": None, "thumb": thumb, "author": m.get("center", "NASA"),
                    "author_url": "https://images.nasa.gov", "license": "NASA media (no copyright in the US; no endorsement implied)",
                    "license_url": "https://www.nasa.gov/nasa-brand-center/images-and-media/", "type": "video", "previews": [thumb]})
    return out, None

PROVIDERS = [("pexels", pexels), ("pixabay", pixabay), ("wikimedia", wikimedia), ("nasa", nasa)]

# ------------------------------------------------------------------ puntuación
def score(c, scene, queries):
    words = set(re.findall(r"[a-z]{3,}", " ".join(queries).lower()))
    title = c["title"].lower()
    rel = len([w for w in words if w in title]) / max(1, len(words))
    loc = (scene.get("location") or {}).get("name", "")
    loc_tokens = [w for w in re.findall(r"[a-z]{4,}", loc.lower())]
    geo = 1.0 if not loc_tokens else (1.0 if any(w in title for w in loc_tokens) else 0.35)
    res = 1.0 if (c.get("w") or 0) >= 1920 else (0.6 if (c.get("w") or 0) >= 1280 else 0.3)
    asp = 1.0 if c.get("w") and c.get("h") and abs(c["w"] / c["h"] - 16 / 9) < 0.15 else 0.6
    need = scene["end"] - scene["start"] + 1
    dur = 1.0 if (c.get("dur") or need) >= need else 0.5
    pri = {"pexels": 1.0, "pixabay": 0.95, "wikimedia": 0.85, "nasa": 0.85}[c["provider"]]
    s = (0.35 * rel + 0.25 * geo + 0.15 * res + 0.1 * asp + 0.1 * dur + 0.05) * pri
    c["score"] = round(s, 3); c["geo_match"] = geo == 1.0
    c["generic"] = bool(loc_tokens) and geo < 1.0     # si se usa, NO insinuar que es ese lugar
    return c

def contact_sheet(cands, out):
    tiles = []
    tmp = out / "tmp"; tmp.mkdir(parents=True, exist_ok=True)
    for i, c in enumerate(cands):
        if c.get("preview_video"):
            # 3 fotogramas reales del clip (20 %, 50 %, 80 %) para comprobar QUÉ muestra y que no hay marcas de agua
            pv = tmp / f"pv_{i:02d}.mp4"
            try:
                req = urllib.request.Request(c["preview_video"], headers={"User-Agent": UA}); pv.write_bytes(urllib.request.urlopen(req, timeout=60).read())
                d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pv)], capture_output=True, text=True).stdout or 0)
                ok = 0
                for j, f in enumerate((0.2, 0.5, 0.8)):
                    p = tmp / f"{i:02d}_{j}.jpg"
                    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(d * f), "-i", str(pv), "-frames:v", "1", "-vf",
                                    f"scale=320:180:force_original_aspect_ratio=increase,crop=320:180,drawtext=text='{i}':x=6:y=4:fontsize=28:fontcolor=yellow:box=1:boxcolor=black", str(p)])
                    if p.exists(): tiles.append(p); ok += 1
                pv.unlink(missing_ok=True)
                if ok: continue
            except Exception: pass
        for j, u in enumerate((c.get("previews") or [c.get("thumb")])[:3]):
            if not u: continue
            p = tmp / f"{i:02d}_{j}.jpg"
            try:
                req = urllib.request.Request(u, headers={"User-Agent": UA}); p.write_bytes(urllib.request.urlopen(req, timeout=30).read())
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-vf",
                                f"scale=320:180:force_original_aspect_ratio=increase,crop=320:180,drawtext=text='{i}':x=6:y=4:fontsize=28:fontcolor=yellow:box=1:boxcolor=black", str(p)], check=True)
                tiles.append(p)
            except Exception: pass
    if not tiles: return None
    cols = 6  # 2 candidatos por fila (3 fotogramas cada uno)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-pattern_type", "glob", "-i", str(tmp / "*.jpg"), "-vf", f"tile={cols}x{(len(tiles) + cols - 1) // cols}", "-frames:v", "1", str(out / "sheet.jpg")])
    return out / "sheet.jpg"

def main(a):
    load_env()
    work = Path(a[0]); sb = json.loads((work / "storyboard.json").read_text())
    only = set(a[a.index("--only") + 1].split(",")) if "--only" in a else None
    per = int(a[a.index("--per") + 1]) if "--per" in a else 6
    report = []
    for s in sb["scenes"]:
        if only and s["id"] not in only: continue
        qs = s.get("mediaQueries")
        if not qs: continue
        cands, notes = [], []
        for name, fn in PROVIDERS:
            for q in qs[:4]:
                try:
                    r, note = fn(q, per)
                    if note: notes.append(f"{name}: {note}"); break
                    cands += r
                except Exception as e:
                    notes.append(f"{name}: {type(e).__name__} {e}"[:160]); break
        seen, uniq = set(), []
        for c in cands:
            k = (c["provider"], c["id"])
            if k not in seen: seen.add(k); uniq.append(score(c, s, qs))
        uniq.sort(key=lambda c: -c["score"]); uniq = uniq[:12]
        out = work / "assets/candidates" / s["id"]; out.mkdir(parents=True, exist_ok=True)
        sheet = contact_sheet(uniq, out) if uniq else None
        (out / "candidates.json").write_text(json.dumps({"scene": s["id"], "queries": qs, "notes": notes, "candidates": uniq}, ensure_ascii=False, indent=1))
        report.append(f"{s['id']}: {len(uniq)} candidatos {'-> ' + str(sheet) if sheet else ''} {'; '.join(set(notes))}")
    print("\n".join(report) or "Ninguna escena tiene mediaQueries.")

if __name__ == "__main__":
    main(sys.argv[1:])
