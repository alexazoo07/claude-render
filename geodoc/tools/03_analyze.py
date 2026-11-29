#!/usr/bin/env python3
"""Paso 3 — Análisis narrativo de la transcripción.

  python3 -I tools/03_analyze.py work/X
Lee work/X/transcript.json (+ pauses.json, energy.json) y escribe work/X/analysis.json con:
  words[]       todas las palabras con su tiempo (índice global)
  sentences[]   frases con inicio/fin, tipo (pregunta, contraste, revelación, cifra...) y energía de voz
  entities[]    lugares detectados (país, ciudad, río, región, mar...) con el tiempo EXACTO de la mención
  numbers[]     cifras, porcentajes, años, siglos, distancias, superficies, poblaciones
  topics[]      bloques temáticos (cambio de tema por pausas largas + cambio de entidades dominantes)
  footage_cues[]conceptos que piden vídeo real (paisaje, ciudad, actividad humana...)
Todo lo detectado es un BORRADOR: Claude lo revisa al escribir el storyboard.
"""
import difflib, json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def norm(s):
    s = unicodedata.normalize("NFD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9 ]+", " ", s).strip()

STOP = set("""a al algo ante bajo cabe con contra de del desde durante el ella ellas ellos en entre era es esa ese eso esta este
esto fue ha han hasta hay la las le les lo los mas me mi muy no nos o para pero por que se si sin sobre son su sus
tambien tan te un una uno unos unas y ya aqui alli asi como cuando donde todo toda todos todas otra otro mismo
norte sur este oeste costa gran grande ciudad pais region mundo tierra parte zona centro""".split())

NUM_WORDS = {"un": 1, "uno": 1, "una": 1, "dos": 2, "tres": 3, "cuatro": 4, "cinco": 5, "seis": 6, "siete": 7, "ocho": 8,
             "nueve": 9, "diez": 10, "once": 11, "doce": 12, "quince": 15, "veinte": 20, "treinta": 30, "cuarenta": 40,
             "cincuenta": 50, "cien": 100, "ciento": 100, "mil": 1000, "medio": 0.5}
UNITS = {"kilometros": "km", "km": "km", "kilometros cuadrados": "km2", "metros": "m", "millas": "mi",
         "personas": "hab", "habitantes": "hab", "por ciento": "%", "%": "%", "dolares": "USD", "euros": "EUR",
         "anos": "años", "grados": "°", "hectareas": "ha", "toneladas": "t"}
MULT = {"mil": 1e3, "millon": 1e6, "millones": 1e6, "billones": 1e12, "millardos": 1e9}
CONTRAST = ["pero", "sin embargo", "en cambio", "aun asi", "a pesar", "mientras que", "por el contrario", "incluso"]
REVEAL = ["la respuesta", "resulta que", "en realidad", "la clave", "el secreto", "lo que nadie", "sorprendente",
          "increible", "la razon", "por eso", "y aqui", "la verdad"]
FOOTAGE_HINTS = {"ciudad": "city", "metropoli": "city", "capital": "city", "desierto": "desert", "dunas": "desert",
                 "selva": "jungle", "bosque": "forest", "montana": "mountains", "cordillera": "mountains", "rio": "river",
                 "puerto": "port", "barco": "ship", "pesca": "fishing", "mina": "mining", "diamante": "diamonds",
                 "playa": "beach", "oceano": "ocean", "olas": "waves", "niebla": "fog", "costa": "coastline",
                 "agricultura": "farming", "campo": "farmland", "ganado": "cattle", "carretera": "road", "tren": "train",
                 "mercado": "market", "trafico": "traffic", "petroleo": "oil", "naufragio": "shipwreck", "hielo": "ice",
                 "volcan": "volcano", "lluvia": "rain", "sequia": "drought", "focas": "seals"}

def main(work):
    work = Path(work)
    tr = json.loads((work / "transcript.json").read_text())
    pauses = json.loads((work / "pauses.json").read_text()) if (work / "pauses.json").exists() else []
    en = json.loads((work / "energy.json").read_text()) if (work / "energy.json").exists() else None
    words = []
    for s in tr["segments"]:
        for w in s["words"]:
            words.append({"i": len(words), "w": w["w"], "n": norm(w["w"]), "start": w["start"], "end": w["end"]})

    def energy(a, b):
        if not en: return None
        h = en["hop_s"]; r = en["rms"][int(a / h):max(int(a / h) + 1, int(b / h))]
        return round(sum(r) / len(r), 4) if r else None

    # ---- frases
    sents, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.?!…]$", w["w"]) or (len(cur) > 28):
            sents.append(cur); cur = []
    if cur: sents.append(cur)
    S = []
    for k, ws in enumerate(sents):
        txt = " ".join(x["w"] for x in ws); n = norm(txt)
        tags = []
        if "?" in txt or "¿" in txt: tags.append("question")
        if any(re.search(r"\b" + c + r"\b", n) for c in CONTRAST): tags.append("contrast")
        if any(c in n for c in REVEAL): tags.append("reveal")
        if re.search(r"\d", txt): tags.append("figure")
        S.append({"id": k, "start": ws[0]["start"], "end": ws[-1]["end"], "w0": ws[0]["i"], "w1": ws[-1]["i"],
                  "text": txt, "tags": tags, "energy": energy(ws[0]["start"], ws[-1]["end"])})
    if S:
        es = sorted(x["energy"] or 0 for x in S); med = es[len(es) // 2] or 1e-6
        for x in S: x["intensity"] = round((x["energy"] or med) / med, 2)

    # ---- entidades (n-gramas de 1-4 palabras contra el gazetteer, con coincidencia aproximada)
    gaz = json.loads((ROOT / "data/gazetteer.json").read_text())
    by_key = {}
    for g in gaz: by_key.setdefault(g["key"], []).append(g)
    keys = list(by_key)
    first_tok = {}
    for k in keys: first_tok.setdefault(k.split()[0][:3], []).append(k)
    ents, used = [], set()
    for fuzzy, n in [(False, 4), (False, 3), (False, 2), (False, 1), (True, 4), (True, 3), (True, 2), (True, 1)]:
        for i in range(len(words) - n + 1):
            if any(j in used for j in range(i, i + n)): continue
            ws = words[i:i + n]; key = " ".join(x["n"] for x in ws).strip()
            if not key or key in STOP or len(key) < 4: continue
            if n == 1 and (key in STOP or not ws[0]["w"][:1].isupper()): continue   # una palabra: exige mayúscula
            cand = by_key.get(key)
            score = 1.0
            if fuzzy and cand: continue
            if not fuzzy and not cand: continue
            if not cand and len(key) >= 5 and not ws[-1]["n"] in STOP:
                pool = first_tok.get(key.split()[0][:3], [])
                m = difflib.get_close_matches(key, pool, n=1, cutoff=0.86)
                if m: cand = by_key[m[0]]; score = round(difflib.SequenceMatcher(None, key, m[0]).ratio(), 2)
            if not cand: continue
            pri = {"country": 0, "city": 1, "river": 2, "coast": 2, "marine": 3}
            cand = sorted(cand, key=lambda g: (pri.get(g["kind"].split(":")[0], 4), -(g.get("pop") or 0)))
            g = cand[0]
            ents.append({"text": " ".join(x["w"] for x in ws).strip(" ,.;:"), "match": g["name"], "kind": g["kind"], "id": g["id"],
                         "lon": g.get("lon"), "lat": g.get("lat"), "t": ws[0]["start"], "t_end": ws[-1]["end"],
                         "w": ws[0]["i"], "score": score, "alternatives": [c["name"] + " (" + c["kind"] + ")" for c in cand[1:4]]})
            used.update(range(i, i + n))
    ents.sort(key=lambda e: e["t"])

    # ---- cifras
    nums = []
    for i, w in enumerate(words):
        raw = w["w"].strip(",.;:¿?¡!")
        val = None
        m = re.fullmatch(r"(\d{1,3}(?:[.\s]\d{3})+|\d+(?:,\d+)?)(%?)", raw)
        if m:
            s = m.group(1)
            val = float(s.replace(".", "").replace(" ", "").replace(",", ".")) if re.search(r"[.\s]\d{3}", s) else float(s.replace(",", "."))
        elif w["n"] in NUM_WORDS and i + 1 < len(words) and words[i + 1]["n"] in MULT:
            val = NUM_WORDS[w["n"]]
        if val is None: continue
        nxt = " ".join(x["n"] for x in words[i + 1:i + 4])
        mult = 1
        for k, v in sorted(MULT.items(), key=lambda kv: -len(kv[0])):
            if nxt.startswith(k): mult = v; nxt = nxt[len(k):].strip(); break
        unit = "%" if raw.endswith("%") else None
        for k, v in sorted(UNITS.items(), key=lambda kv: -len(kv[0])):
            if nxt.startswith(k) or nxt.startswith("de " + k): unit = v; break
        kind = "year" if (unit is None and 1000 <= val <= 2100 and mult == 1 and "," not in raw) else "quantity"
        nums.append({"text": " ".join(x["w"] for x in words[i:i + 4]), "value": val * mult, "unit": unit, "kind": kind,
                     "t": w["start"], "w": i})
    for i, w in enumerate(words):  # siglos
        if w["n"] == "siglo" and i + 1 < len(words):
            nums.append({"text": "siglo " + words[i + 1]["w"], "value": words[i + 1]["w"].strip(".,"), "unit": "siglo", "kind": "century", "t": w["start"], "w": i})

    # ---- pistas de vídeo real
    cues = []
    for i, w in enumerate(words):
        k = w["n"]
        for h, tag in FOOTAGE_HINTS.items():
            if k.startswith(h):
                cues.append({"concept": tag, "word": w["w"], "t": w["start"], "w": i}); break

    # ---- bloques temáticos: pausa larga (>0.9 s) o 2 frases seguidas con entidades distintas
    long_p = [p["start"] for p in pauses if p["dur"] > 0.9]
    topics, t0 = [], 0.0
    for x in S:
        if any(x["start"] - 1.2 < p <= x["start"] for p in long_p) and x["start"] - t0 > 20:
            topics.append({"start": t0, "end": x["start"]}); t0 = x["start"]
    topics.append({"start": t0, "end": tr["duration"]})

    out = {"duration": tr["duration"], "words": words, "sentences": S, "entities": ents, "numbers": nums,
           "footage_cues": cues, "topics": topics, "pauses": pauses}
    (work / "analysis.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"{len(S)} frases, {len(ents)} entidades, {len(nums)} cifras, {len(cues)} pistas de vídeo, {len(topics)} bloques")
    for e in ents: print(f"  {e['t']:7.2f}  {e['text']:<28} -> {e['match']} [{e['kind']}] {e['score']}")
    for n in nums: print(f"  {n['t']:7.2f}  {n['text']:<28} = {n['value']} {n['unit']} ({n['kind']})")

if __name__ == "__main__":
    main(sys.argv[1])
