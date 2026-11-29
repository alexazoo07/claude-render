#!/usr/bin/env python3
# Storyboard de "El tamaño real de México" (dirección de Claude). Tiempos = audio alargado (retime.json).
import json, math, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools"))
from geo_helpers import fit, coast  # noqa

W = ROOT / "public/work/mexico"
C50 = json.loads((ROOT / "public/geo/countries50.json").read_text())
USMX = json.loads(Path("/tmp/usmx_border.json").read_text())

def cam(lon, lat, alt, pitch=30, bearing=0): return {"lon": lon, "lat": lat, "alt": alt, "pitch": pitch, "bearing": bearing}
def fitc(b, pitch=30, bearing=0, margin=1.0):
    c = fit(*b, pitch); c["alt"] = round(c["alt"] * margin); c["bearing"] = bearing; return c

MEXC = C50["MEX"]["c"]                       # ancla de la silueta de México
MEXV = fitc([-117.5, 14.0, -86.5, 33.0], 28, 0, 1.05)
MEXV_T = cam(-100.5, 22.0, 2700, 42, -10)
NATL = cam(-62, 50, 7000, 24, 8)            # Atlántico norte: México y Groenlandia
GRL = cam(-43, 69, 3900, 36, 0)
ALK = cam(-150, 61, 3700, 36, 0)
EUR = cam(8, 47, 4400, 28, 0)
EURW = cam(12, 50, 6800, 22, 0)
USA = cam(-98, 37, 6200, 25, 0)
CAM_ = cam(-86, 13, 2600, 32, 0)
SAM = cam(-62, -12, 8200, 20, 0)
ASIA = cam(134, 35, 4600, 28, 0)
MIDE = cam(46, 33, 4600, 28, 0)
ATL = cam(-50, 32, 11500, 15, 0)

TIJ = [-117.04, 32.53]; CAN = [-86.85, 21.16]; VER = [-96.13, 19.2]; CAD = [-6.3, 36.5]
LIS = [-9.14, 38.72]; VAR = [21.01, 52.23]; LON = [-0.13, 51.51]; EST = [28.98, 41.01]

def ext_gc(a, b, f):
    """punto en el círculo máximo a->b a una fracción f (puede ser > 1)"""
    def v(p):
        lo, la = map(math.radians, p); return [math.cos(la) * math.cos(lo), math.sin(la), -math.cos(la) * math.sin(lo)]
    A, B = v(a), v(b); om = math.acos(sum(x * y for x, y in zip(A, B)))
    P = [(math.sin((1 - f) * om) * x + math.sin(f * om) * y) / math.sin(om) for x, y in zip(A, B)]
    return [round(math.degrees(math.atan2(-P[2], P[0])), 3), round(math.degrees(math.asin(P[1])), 3)]
COAST_END = ext_gc(VER, CAD, 11122 / 8739)

SC = []
def S(id, a, b, concept, text, camera=None, layers=(), sfx=(), tin=None, q=None, caption=None, src=("narración",), conf=(0.9, 0.85), typ="map"):
    d = {"id": id, "start": a, "end": b, "type": typ, "concept": concept, "text": text, "layers": list(layers), "sfx": list(sfx),
         "sources": list(src), "confidence": {"factual": conf[0], "visual": conf[1]}, "transitionIn": tin or {"type": "continuous"}}
    if camera: d["camera"] = camera
    if q:
        d["mediaQueries"] = q; d["footageSlot"] = True
        d["mediaCaption"] = caption
        d["transitionIn"] = tin or {"type": "dissolve", "dur": 0.35}
        d["transitionOut"] = {"type": "dissolve", "dur": 0.3}
    SC.append(d)

def mv(t0, t1, to, move="flyTo", **k): return {"move": move, "to": to, "t0": t0, "t1": t1, **k}
def L(kind, t, **k): return {"kind": kind, "t": t, **k}
def fx(t, name, g=0.45): return {"t": t, "name": name, "gain": g}

# ============================ INTRO (0 - 28.3) ============================
# Mapa Mercator con cámara viva: cada mención = un zoom/barrido rápido (nunca un plano estático)
MERC1 = L("mercator", 0.0, dur=0.25, out=17.3, morph=[{"t": 0, "k": 1}, {"t": 16.1, "k": 1}, {"t": 17.1, "k": 0}],
          view=[{"t": 0.0, "lon": -101, "lat": 23, "zoom": 3.2}, {"t": 1.7, "lon": -15, "lat": 28, "zoom": 1.0},
                {"t": 2.5, "lon": -15, "lat": 28, "zoom": 1.02}, {"t": 3.4, "lon": -101, "lat": 23, "zoom": 2.7},
                {"t": 6.8, "lon": -100, "lat": 24, "zoom": 2.95}, {"t": 7.9, "lon": -45, "lat": 66, "zoom": 2.1},
                {"t": 9.5, "lon": -42, "lat": 67, "zoom": 2.25}, {"t": 10.3, "lon": -150, "lat": 63, "zoom": 2.3},
                {"t": 11.9, "lon": -148, "lat": 62, "zoom": 2.45}, {"t": 12.9, "lon": 95, "lat": 58, "zoom": 1.55},
                {"t": 14.1, "lon": 92, "lat": 57, "zoom": 1.65}, {"t": 15.2, "lon": -15, "lat": 28, "zoom": 1.0},
                {"t": 17.3, "lon": -15, "lat": 28, "zoom": 1.06}],
          highlights=[{"iso3": "MEX", "t": 2.73, "color": "#ffd21f", "label": "México", "out": 17.3},
                      {"iso3": "GRL", "t": 7.67, "color": "#ff3b30", "label": "Groenlandia", "out": 17.3},
                      {"iso3": "RUS", "t": 12.67, "color": "#ff3b30", "label": "Rusia", "out": 17.3}],
          marks=[{"text": "Alaska", "lon": -152, "lat": 64, "t": 9.87, "out": 17.3}], centerLon=-15)
S("s001", 0.0, 4.27, "mapa engañoso", "Mira este mapa. Ahora, mira México.", mv(0, 4.27, cam(-100, 30, 21000, 0, 0), "slowDrift"),
  [MERC1], [fx(0.05, "swish_soft", 0.3), fx(1.96, "swish_soft", 0.25), fx(2.73, "pop", 0.35)])
S("s002", 4.27, 14.11, "comparaciones falsas", "Parece un país mediano... Groenlandia, Alaska, Rusia.", None,
  [L("card", 4.45, title="¿Un país mediano?", icon="help-circle", pos="bl", dur=0.4, out=6.9)],
  [fx(7.0, "swish_soft", 0.25), fx(7.67, "pop", 0.3), fx(9.6, "swish_soft", 0.25), fx(9.87, "pop", 0.3), fx(11.9, "swish_soft", 0.25), fx(12.67, "pop", 0.3)])
S("s003", 14.11, 17.12, "mentira", "Pues todo eso es mentira.", None,
  [L("stamp", 15.55, text="Mentira", dur=0.5, out=17.0)], [fx(14.2, "swish_soft", 0.25), fx(15.55, "impact_soft", 0.5)])
S("s004", 17.12, 20.96, "puesto 13", "México es el país número 13 más grande del mundo",
  mv(17.12, 19.6, cam(-102.5, 23.0, 3100, 34, -6), "earthApproach"),
  [L("border", 17.5, iso3="MEX", dur=0.9, glow=1.2, out=28.3), L("label", 17.8, lon=-102.5, lat=24.0, text="México", size=46, out=24.4),
   L("stat", 18.62, value=13, prefix="Nº ", label="país más grande del mundo", pos="tr", dur=0.7, out=24.0)],
  [fx(17.12, "whoosh_long", 0.4), fx(18.62, "tick_count", 0.25)], tin={"type": "dissolve", "dur": 0.4})
S("s005", 20.96, 24.56, "mucho más grande", "y es mucho, mucho más grande de lo que crees.", mv(20.96, 23.6, cam(-97.5, 20.5, 2300, 50, 18), "perspectiveShift"),
  [L("fill", 21.12, iso3="MEX", color="#3dff8c", opacity=0.35, out=28.3)], [fx(21.1, "shimmer", 0.3)])
S("s006", 24.56, 28.29, "mover México", "Hoy te lo voy a demostrar moviendo México por todo el planeta.",
  mv(25.2, 28.29, cam(-72, 30, 11000, 12, 0), "globalReveal"),
  [L("moveShape", 25.68, iso3="MEX", flag=True, keys=[{"t": 26.0, "at": MEXC}, {"t": 30.6, "at": [-30, 38]}, {"t": 33.0, "at": [-5, 45]}], out=33.2)],
  [fx(25.68, "whoosh_long", 0.4)])
# ---- interludio 1: México viajando + título + dos planos reales cortos
S("i101", 28.29, 32.4, "título", "(interludio)", mv(28.29, 32.4, cam(-38, 37, 12500, 8, 0), "slowDrift"),
  [L("chapter", 28.9, title="El tamaño real de México", kicker="Geografía", dur=0.6, out=32.2)], [fx(28.9, "impact_deep", 0.45)])
S("f101", 32.4, 35.9, "Ciudad de México", "(interludio)", None,
  q=["Mexico City aerial drone", "Mexico City skyline"], caption="Ciudad de México", tin={"type": "dissolve", "dur": 0.35})
S("f102", 35.9, 39.29, "paisaje de México", "(interludio)", None,
  q=["Copper Canyon Chihuahua Mexico", "Mexico mountains aerial"], caption=None, tin={"type": "dissolve", "dur": 0.3})

# ============================ MERCATOR (39.3 - 82.7) ============================
MERC_A = L("mercator", 39.29, dur=0.35, out=43.9, morph=[{"t": 39.3, "k": 1}],
           view=[{"t": 39.29, "lon": -20, "lat": 30, "zoom": 1.0}, {"t": 43.9, "lon": -30, "lat": 35, "zoom": 1.35}], centerLon=-20)
S("s010", 39.29, 43.8, "por qué engaña", "Pero primero, ¿por qué el mapa nos engaña?", None,
  [MERC_A, L("chapter", 41.14, title="¿Por qué el mapa engaña?", dur=0.5, out=43.6)], [fx(39.4, "swish_soft", 0.3), fx(41.0, "riser", 0.25)],
  tin={"type": "dissolve", "dur": 0.4})
S("f103", 43.8, 48.91, "Gerardus Mercator", "La culpa la tiene este señor. Gerardus Mercator.", None,
  [L("card", 45.68, title="Gerardus Mercator", lines=["Cartógrafo flamenco", "1512 – 1594"], icon="compass", pos="bl", lineTimes=[46.3, 46.9], dur=0.4)],
  q=["Gerardus Mercator portrait", "Mercator 1569 world map"], caption=None, tin={"type": "dissolve", "dur": 0.35},
  src=("narración", "Encyclopaedia Britannica: Gerardus Mercator (1512-1594)"))
S("f131", 48.91, 52.3, "barcos 1569", "En 1569 dibujó un mapa pensado para que los barcos...", None,
  [L("stat", 49.05, value=1569, year=True, label="mapa de Mercator", pos="tr", dur=0.7, out=52.2)],
  q=["sailing ship ocean", "tall ship sailing sea", "old sailing ship waves", "sailboat ocean aerial"], caption=None, tin={"type": "dissolve", "dur": 0.3})
MERC_B = L("mercator", 52.3, dur=0.3, out=55.8, morph=[{"t": 52.3, "k": 1}], ship={"t": 52.6, "from": [-9.2, 38.7], "to": [-66, 18.4], "dur": 2.4},
           view=[{"t": 52.3, "lon": -25, "lat": 32, "zoom": 2.1}, {"t": 55.8, "lon": -45, "lat": 27, "zoom": 2.35}], centerLon=-20)
S("s011", 52.3, 55.73, "rumbo constante", "...pudieran navegar en línea recta.", None,
  [MERC_B, L("card", 52.6, title="Rumbo constante", lines=["Recta en el mapa = rumbo fijo con la brújula"], icon="ship", pos="bl", dur=0.4, out=55.6)],
  [fx(52.6, "draw_line", 0.35)], tin={"type": "dissolve", "dur": 0.3})
S("s011b", 55.73, 57.95, "la Tierra es una esfera", "El problema es que la Tierra es una esfera", mv(55.73, 57.95, cam(-30, 20, 15000, 0, 0), "orbit", orbitDeg=40),
  [L("label", 56.85, lon=-30, lat=5, text="Esfera", size=56, out=57.9)], [fx(55.8, "whoosh", 0.3)], tin={"type": "dissolve", "dur": 0.35})
MERC_C = L("mercator", 57.95, dur=0.35, out=76.3, morph=[{"t": 57.95, "k": 0}, {"t": 60.2, "k": 0}, {"t": 61.7, "k": 1}],
           tissot={"t": 62.26, "out": 66.0},
           view=[{"t": 57.95, "lon": -20, "lat": 22, "zoom": 1.0}, {"t": 61.7, "lon": -20, "lat": 26, "zoom": 1.0},
                 {"t": 62.3, "lon": -20, "lat": 26, "zoom": 1.0}, {"t": 64.9, "lon": 10, "lat": 50, "zoom": 1.55},
                 {"t": 66.1, "lon": 10, "lat": 50, "zoom": 1.6}, {"t": 67.9, "lon": -100, "lat": 60, "zoom": 1.9},
                 {"t": 68.8, "lon": 95, "lat": 62, "zoom": 1.7}, {"t": 69.6, "lon": -42, "lat": 70, "zoom": 2.0},
                 {"t": 70.5, "lon": -35, "lat": 48, "zoom": 1.15}, {"t": 71.4, "lon": -35, "lat": 46, "zoom": 1.18},
                 {"t": 72.4, "lon": -100, "lat": 23, "zoom": 2.7}, {"t": 76.3, "lon": -101, "lat": 23, "zoom": 3.0}],
           highlights=[{"iso3": "CAN", "t": 67.94, "color": "#ff3b30", "label": "Canadá", "out": 71.6},
                       {"iso3": "RUS", "t": 68.82, "color": "#ff3b30", "label": "Rusia", "out": 71.6},
                       {"iso3": "GRL", "t": 69.56, "color": "#ff3b30", "label": "Groenlandia", "out": 71.6},
                       {"iso3": "MEX", "t": 71.78, "color": "#ffd21f", "label": "México", "out": 76.3}], centerLon=-20)
S("s012", 57.95, 62.26, "esfera a rectángulo", "...y para aplanarla en un rectángulo hay que estirarla.", None,
  [MERC_C, L("card", 58.4, title="Esfera → rectángulo", lines=["Para aplanarla hay que estirarla"], lineTimes=[60.61], icon="globe", pos="tl", dur=0.4, out=62.0)],
  [fx(58.0, "swish_soft", 0.3), fx(60.3, "riser", 0.25)], tin={"type": "dissolve", "dur": 0.35})
S("s013", 62.26, 66.14, "estiramiento", "Cuanto más te alejas del ecuador, más se estira todo.", None,
  [L("card", 62.6, title="Círculos de Tissot", lines=["Todos miden lo mismo en la Tierra"], icon="circle", pos="bl", dur=0.4, out=66.0)],
  [fx(62.3, "shimmer", 0.3)], src=("narración", "Indicatriz de Tissot (propiedad matemática de la proyección)"))
S("s014", 66.14, 76.2, "norte gigante", "Por eso los países del Norte... se ven gigantes y México... sale encogido.", None,
  [L("stamp", 70.56, text="Gigantes", color="#ff3b30", size=110, pos="top", dur=0.4, out=71.7),
   L("stamp", 74.58, text="Encogido", color="#ffd21f", size=110, pos="bottom", rotate=6, dur=0.4, out=76.1)],
  [fx(67.6, "swish_soft", 0.25), fx(67.94, "pop", 0.3), fx(68.5, "swish_soft", 0.25), fx(68.82, "pop", 0.3), fx(69.3, "swish_soft", 0.25), fx(69.56, "pop", 0.3),
   fx(71.5, "swish_soft", 0.3), fx(71.78, "pop", 0.35), fx(74.58, "impact_soft", 0.4)])
S("f132", 76.2, 79.8, "400 años", "Más de 400 años después seguimos usando ese mapa", None,
  [L("stat", 76.5, value=400, prefix="+", suffix=" años", label="usando el mismo mapa", pos="tr", dur=0.8, out=79.7)],
  q=["antique world globe", "old world map vintage", "vintage globe rotating", "old atlas map pages"], caption=None, tin={"type": "dissolve", "dur": 0.35})
S("f104", 79.8, 80.66, "escuelas", "en las escuelas,", None, q=["classroom world map"], caption="Escuelas", tin={"type": "cut", "dur": 0.1})
S("f133", 80.66, 81.5, "internet", "en internet", None, q=["laptop world map", "laptop browsing internet map", "computer screen world map"], caption="Internet", tin={"type": "cut", "dur": 0.1})
S("f105", 81.5, 82.65, "teléfonos", "y en los teléfonos.", None, q=["smartphone map navigation"], caption="Teléfonos", tin={"type": "cut", "dur": 0.1})
# ---- interludio 2: el globo sin distorsión
S("f106", 82.65, 85.6, "globo terráqueo", "(interludio)", None, q=["spinning globe close up"], caption=None, tin={"type": "dissolve", "dur": 0.3})
S("s016", 85.6, 94.65, "a tamaño real", "(interludio)", mv(85.6, 92.6, cam(-101, 23.5, 3400, 30, -4), "earthApproach"),
  [L("border", 88.0, iso3="MEX", dur=0.9, glow=1.2, out=102.0), L("chapter", 88.6, title="México a tamaño real", kicker="Sin distorsión", dur=0.5, out=93.6)],
  [fx(85.6, "whoosh_long", 0.4)], tin={"type": "dissolve", "dur": 0.4})

# ============================ GROENLANDIA Y ALASKA (94.7 - 141.4) ============================
TRAVEL1 = L("moveShape", 99.9, iso3="MEX", flag=True, out=196.5, keys=[
    {"t": 100.03, "at": MEXC}, {"t": 100.9, "at": [MEXC[0] + 3, MEXC[1] + 2]},   # "moverlo": pequeño despegue
    {"t": 104.3, "at": [MEXC[0] + 3, MEXC[1] + 2]}, {"t": 107.4, "at": [-41, 72.5]},   # a Groenlandia
    {"t": 122.0, "at": [-41, 72.5]}, {"t": 125.0, "at": [-152, 63.5]},                  # a Alaska
    {"t": 136.8, "at": [-152, 63.5]}, {"t": 141.0, "at": [-60, 58]}, {"t": 146.3, "at": [6.5, 46.0]}])  # a Europa
S("s020", 94.65, 97.73, "vamos a hacer algo", "Así que, vamos a hacer algo.", mv(94.65, 97.73, MEXV_T, "orbit", orbitDeg=24),
  [L("fill", 94.8, iso3="MEX", color="#3dff8c", opacity=0.3, out=100.0)], [fx(95.97, "tick", 0.3)])
S("s021", 97.73, 103.28, "quitar distorsión", "Vamos a quitarle a México la distorsión y a moverlo por el mundo a su tamaño real.",
  mv(99.0, 102.0, cam(-98, 26, 5200, 30, 0)),
  [TRAVEL1, L("stamp", 101.47, text="Tamaño real", color="#3dff8c", size=100, pos="top", dur=0.5, out=103.2)],
  [fx(100.03, "whoosh", 0.4), fx(101.47, "impact_soft", 0.4)])
S("s022", 103.28, 109.49, "Groenlandia", "Empecemos por Groenlandia. En el mapa parece tres veces más grande que México.",
  mv(103.3, 106.9, NATL),
  [L("border", 104.12, iso3="GRL", color="#ff3b30", dur=0.9, out=121.6), L("label", 104.3, lon=-42, lat=78.5, text="Groenlandia", size=40, out=121.6),
   L("card", 106.6, title="En el mapa Mercator", lines=["Groenlandia parece ×3 México"], lineTimes=[107.0], icon="map", pos="tr", dur=0.4, out=109.4)],
  [fx(103.3, "whoosh", 0.4), fx(104.12, "pop", 0.35)])
S("s023", 109.49, 119.54, "superficies reales", "En la realidad, Groenlandia mide unos 2.160.000 km². México, 1.964.000.", mv(109.49, 119.54, GRL, "orbit", orbitDeg=26),
  [L("card", 110.47, title="Superficie real", lines=["Groenlandia ≈ 2.160.000 km²", "México ≈ 1.964.000 km²"], lineTimes=[111.47, 116.39], icon="ruler", pos="tr", dur=0.4, out=121.4)],
  [fx(111.47, "tick", 0.3), fx(116.39, "tick", 0.3)], src=("narración", "CIA World Factbook"))
S("s024", 119.54, 121.66, "casi iguales", "Son casi iguales.", None,
  [L("stamp", 119.7, text="Casi iguales", color="#ffd21f", size=110, pos="bottom", rotate=-4, dur=0.5, out=121.6)], [fx(119.7, "impact_soft", 0.4)])
S("s025", 121.66, 126.81, "Alaska", "Y Alaska, que en el mapa parece enorme, es más pequeña que México.", mv(121.7, 124.9, ALK),
  [L("border", 121.8, iso3="USA", admin1="Alaska", color="#ff3b30", dur=0.9, out=136.5), L("label", 122.0, lon=-153, lat=69.5, text="Alaska", size=40, out=136.5)],
  [fx(121.7, "whoosh", 0.4), fx(121.8, "pop", 0.35)])
S("s026", 126.81, 131.38, "le sobra territorio", "Si pones México encima de Alaska, le sobra territorio por todos lados.", mv(126.81, 131.38, ALK, "orbit", orbitDeg=24),
  [L("fill", 128.79, iso3="USA", admin1="Alaska", color="#ff3b30", opacity=0.35, out=136.5),
   L("icon", 129.13, name="maximize", lon=-140, lat=56, color="#3dff8c", label="Sobra territorio", out=136.0)], [fx(129.1, "pop", 0.35)])
# ---- interludio 3 (131.4-141.4)
S("f107", 131.38, 134.7, "Alaska", "(interludio)", None, q=["Alaska mountains aerial", "Alaska glacier aerial", "Denali Alaska landscape"], caption="Alaska")
S("f108", 134.7, 137.9, "Groenlandia", "(interludio)", None, q=["Greenland ice aerial", "Greenland icebergs", "Greenland glacier drone"], caption="Groenlandia")
S("s027", 137.9, 141.38, "viaje a Europa", "(interludio)", mv(137.9, 141.38, cam(-30, 52, 9800, 12, 0)), [], [fx(137.9, "whoosh_long", 0.4)], tin={"type": "dissolve", "dur": 0.4})

# ============================ EUROPA (141.4 - 206.5) ============================
EU5 = [("ESP", 150.54, "España", [-3.7, 40.2]), ("FRA", 151.71, "Francia", [2.4, 46.6]), ("DEU", 152.88, "Alemania", [10.3, 51.1]),
       ("ITA", 154.15, "Italia", [12.6, 42.8]), ("GBR", 155.76, "Reino Unido", [-2.0, 53.6])]
S("s030", 141.38, 147.82, "Europa", "Ahora vamos a Europa. Coloquemos México encima del viejo continente.", mv(141.4, 145.6, EUR),
  [L("label", 143.0, lon=20, lat=58, text="Europa", size=46, out=147.7)], [fx(141.4, "whoosh", 0.4), fx(146.2, "pop", 0.35)])
S("s031", 147.82, 159.51, "tapa 5 países", "México tapa España, Francia, Alemania, Italia y el Reino Unido, los 5 países juntos.", mv(147.82, 159.51, EUR, "orbit", orbitDeg=22),
  [L("border", t, iso3=k, color="#ff3b30", dur=0.6, out=176.0) for k, t, _, _ in EU5] +
  [L("label", t + 0.05, lon=c[0], lat=c[1], text=n, size=30, out=159.4) for k, t, n, c in EU5] +
  [L("stat", 157.0, value=5, label="países juntos", pos="tr", dur=0.6, out=159.4)],
  [fx(t, "pop", 0.3) for _, t, _, _ in EU5])
S("f109", 159.51, 164.76, "Europa: ciudades", "Si sumas la superficie de España, Francia, Alemania, Italia y Reino Unido",
  None, [L("card", 159.6, title="Suma de superficies", lines=["España", "Francia", "Alemania", "Italia", "Reino Unido"], lineTimes=[160.79, 161.98, 162.5, 163.2, 163.88], icon="plus", pos="left", dur=0.4)],
  q=["Europe aerial city", "Paris aerial drone", "Madrid aerial drone", "Berlin aerial", "Rome aerial drone"], caption=None)
S("s032", 164.76, 171.72, "casi lo mismo", "te da casi exactamente lo mismo que México, 1.960.000 km².", mv(164.76, 171.72, EURW, "slowDrift"),
  [L("fill", 165.1, iso3=k, color="#ff3b30", opacity=0.35, out=176.0) for k, *_ in EU5] +
  [L("stat", 167.72, value=1.96, suffix=" M km²", decimals=2, label="casi lo mismo que México", pos="tr", dur=1.0, out=171.6)],
  [fx(167.72, "tick_count", 0.3)], src=("narración", "superficies oficiales (Francia metropolitana)"))
S("s033", 171.72, 176.43, "5 potencias", "5 de las mayores potencias de Europa caben dentro de México.", mv(171.72, 176.43, EUR, "orbit", orbitDeg=20),
  [L("icon", 173.0, name="crown", lon=3, lat=51.5, color="#ffd21f", label="5 potencias", out=176.3)], [fx(173.92, "shimmer", 0.35)])
S("s034", 176.43, 181.01, "países sueltos", "Y si lo comparamos con países sueltos, la diferencia es brutal.", mv(176.5, 179.3, MEXV),
  [L("border", 177.0, iso3="MEX", glow=1.2, dur=0.8, out=189.3)], [fx(176.5, "whoosh_long", 0.4), fx(179.43, "impact_soft", 0.4)], tin={"type": "dissolve", "dur": 0.4})
SPAIN4 = [[-109.0, 29.6], [-102.0, 25.0], [-97.6, 19.6], [-90.4, 18.6]]
S("s035", 181.01, 189.4, "cuántos caben", "En México caben casi 4 España, 8 Reinos Unidos, más de 6 Italia y más de 5 Alemania.", mv(181.01, 189.4, MEXV, "slowDrift"),
  [L("moveShape", 182.0, iso3="ESP", flag=True, opacity=0.7, keys=[{"t": 182.33 + i * 0.18, "at": [p[0], p[1] + 6]}, {"t": 183.1 + i * 0.18, "at": p}], out=189.3)
   for i, p in enumerate(SPAIN4)] +
  [L("card", 182.33, title="Dentro de México caben", lines=["≈ 4 Españas", "8 Reinos Unidos", "+6 Italias", "+5 Alemanias"], lineTimes=[182.4, 183.6, 185.6, 187.35], icon="layers", pos="tr", dur=0.4)],
  [fx(182.33, "pop", 0.3), fx(183.59, "tick", 0.3), fx(185.57, "tick", 0.3), fx(187.33, "tick", 0.3)], src=("narración", "superficies oficiales"))
EU27 = "AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE".split()
S("s036", 189.4, 195.47, "mitad de la UE", "De hecho, México es casi la mitad de toda la Unión Europea, con sus 27 países juntos.", mv(189.4, 192.0, EURW),
  [L("fill", 192.14, iso3=k, color="#2f6bff", opacity=0.45, mode="fade", dur=0.7, out=195.4) for k in EU27] +
  [L("card", 192.14, title="Unión Europea", lines=["27 países · ≈ 4,2 M km²", "México ≈ 1,96 M km² (casi la mitad)"], lineTimes=[193.44, 194.5], icon="flag", pos="tr", dur=0.4, out=195.4)],
  [fx(189.4, "whoosh", 0.35), fx(192.14, "map_reveal", 0.4)], src=("narración", "Eurostat: superficie UE-27"))
# ---- interludio 4 (195.5-206.5)
S("f110", 195.47, 198.9, "Europa", "(interludio)", None, q=["Paris Eiffel tower aerial", "Europe old town aerial drone", "Rome aerial city"], caption=None)
S("f111", 198.9, 202.3, "Europa 2", "(interludio)", None, q=["Madrid Gran Via aerial", "Berlin aerial city", "London Thames aerial"], caption=None)
TRAVEL2 = L("moveShape", 202.0, iso3="MEX", flag=True, out=251.0, keys=[
    {"t": 202.4, "at": [6.5, 46.0]}, {"t": 206.0, "at": MEXC}, {"t": 215.99, "at": MEXC}, {"t": 218.2, "at": [-97.5, 37.8]},
    {"t": 238.6, "at": [-97.5, 37.8]}, {"t": 239.5, "at": MEXC}])   # vuelve a casa antes de "Texas cabe 3 veces"
S("s037", 202.3, 207.04, "vuelta a América", "(interludio)", mv(202.3, 206.2, USA), [TRAVEL2], [fx(202.3, "whoosh_long", 0.45)], tin={"type": "dissolve", "dur": 0.4})

# ============================ ESTADOS UNIDOS (206.5 - 254.2) ============================
S("s040", 207.04, 214.49, "Estados Unidos", "Pero vamos al vecino del norte. Estados Unidos es unas 5 veces más grande que México, eso es verdad.", mv(207.04, 214.49, USA, "orbit", orbitDeg=18),
  [L("border", 209.56, iso3="USA", color="#2fe6ff", dur=1.0, out=243.0), L("label", 209.8, lon=-99, lat=44, text="Estados Unidos", size=40, out=215.0),
   L("stat", 210.88, value=5, prefix="×", label="más grande que México", pos="tr", dur=0.6, out=214.4)],
  [fx(209.56, "pop", 0.35), fx(210.88, "tick", 0.3)])
S("s041", 214.49, 221.4, "costa a costa", "Pero mira lo que pasa si ponemos México encima. México va casi de costa a costa.", mv(214.49, 221.4, USA, "slowDrift"),
  [L("icon", 219.41, name="waves", lon=-125.5, lat=40, color="#2fe6ff", label="Pacífico", out=221.3),
   L("icon", 220.06, name="waves", lon=-71.5, lat=36, color="#2fe6ff", label="Atlántico", out=221.3)],
  [fx(216.0, "whoosh", 0.4), fx(219.41, "pop", 0.3), fx(220.06, "pop", 0.3)])
S("s042", 221.4, 227.04, "Tijuana-Cancún", "De Tijuana a Cancún hay más de 3.200 kilómetros en línea recta.", mv(221.4, 223.0, MEXV),
  [L("marker", 221.52, lon=TIJ[0], lat=TIJ[1], label="Tijuana", out=227.0), L("marker", 222.2, lon=CAN[0], lat=CAN[1], label="Cancún", out=227.0),
   L("distance", 222.3, a=TIJ, b=CAN, text="3.236 KM", dur=1.2, out=227.0)],
  [fx(221.5, "pop", 0.3), fx(222.2, "pop", 0.3), fx(222.3, "draw_line", 0.4)], src=("narración", "distancia ortodrómica calculada"))
S("s043", 227.04, 232.45, "California-Florida", "Si lo colocas sobre Estados Unidos, va desde California hasta muy cerca de Florida.", mv(227.04, 228.8, USA),
  [L("fill", 229.2, iso3="USA", admin1="California", color="#ffd21f", opacity=0.5, dur=0.5, out=232.4), L("label", 229.3, lon=-119.5, lat=37.5, text="California", size=30, out=232.4),
   L("fill", 231.18, iso3="USA", admin1="Florida", color="#ffd21f", opacity=0.5, dur=0.5, out=232.4), L("label", 231.3, lon=-81.6, lat=28.5, text="Florida", size=30, out=232.4)],
  [fx(227.1, "whoosh", 0.35), fx(229.2, "pop", 0.3), fx(231.18, "pop", 0.3)])
S("s044", 232.45, 236.3, "Texas", "Texas. El estado más grande de Estados Unidos, sin contar a Alaska,", mv(232.45, 234.6, cam(-99, 31, 2600, 32, 0)),
  [L("fill", 232.45, iso3="USA", admin1="Texas", color="#ff3b30", opacity=0.55, dur=0.5, out=236.2), L("label", 232.6, lon=-99.3, lat=31.3, text="Texas", size=44, out=236.2)],
  [fx(232.45, "impact_soft", 0.4)])
S("f112", 236.3, 239.6, "Texas", "que allí presumen de que todo es enorme,", None, q=["Texas ranch aerial", "Texas highway aerial", "Texas landscape cattle", "Dallas Texas aerial"], caption="Texas")
TX3 = [[-107.5, 28.2], [-100.8, 23.6], [-94.5, 18.3]]
S("s045", 239.6, 243.04, "Texas ×3", "cabe casi tres veces dentro de México.", mv(239.6, 240.6, MEXV),
  [L("moveShape", 239.7, iso3="USA", admin1="Texas", color="#ff3b30", opacity=0.6, keys=[{"t": 239.77 + i * 0.25, "at": [-99.3, 31.3]}, {"t": 240.9 + i * 0.25, "at": p}], out=243.0) for i, p in enumerate(TX3)] +
  [L("stat", 240.27, value=3, prefix="≈ ×", label="Texas cabe en México", pos="tr", dur=0.6, out=242.9)],
  [fx(239.77, "whoosh_short", 0.35), fx(240.27, "pop", 0.3)], tin={"type": "dissolve", "dur": 0.3})
S("s046", 243.04, 248.52, "frontera 3152", "Y la frontera entre los dos países mide 3.152 kilómetros.", mv(243.04, 245.0, cam(-106, 30.5, 2700, 45, 0)),
  [L("coast", 243.26, coords=USMX, color="#ff3b30", width=6, dur=1.6, out=248.4), L("stat", 245.1, value=3152, suffix=" km", label="de frontera", pos="tr", dur=1.0, out=248.4)],
  [fx(243.26, "draw_line", 0.4), fx(245.1, "tick_count", 0.3)])
S("f113", 248.52, 251.24, "frontera", "Es una de las fronteras más cruzadas del planeta.", None,
  q=["US Mexico border fence", "border wall Tijuana", "Tijuana San Diego border crossing", "border fence desert"], caption="Frontera México – EE. UU.")
S("s047", 251.24, 254.16, "a Latinoamérica", "Ahora bajemos a Latinoamérica.", mv(251.3, 254.16, SAM), [L("label", 253.2, lon=-60, lat=-15, text="Latinoamérica", size=48, out=262.0)],
  [fx(251.3, "whoosh_long", 0.45)], tin={"type": "dissolve", "dur": 0.4})
# ---- interludio 5 (254.2-265.2)
S("f114", 254.16, 257.8, "Latinoamérica", "(interludio)", None, q=["Rio de Janeiro aerial", "Brazil aerial landscape", "Buenos Aires aerial"], caption=None)
S("f115", 257.8, 261.4, "Andes", "(interludio)", None, q=["Andes mountains aerial", "Patagonia landscape", "Amazon rainforest aerial"], caption=None)
S("s050", 261.4, 265.91, "Latinoamérica", "(interludio)", mv(261.4, 265.91, SAM, "orbit", orbitDeg=16), [], [fx(261.4, "swish_soft", 0.35)], tin={"type": "dissolve", "dur": 0.4})

# ============================ LATINOAMÉRICA (265.2 - 299.8) ============================
S("s051", 265.91, 272.38, "tercero", "México es el tercer país más grande de la región, solo por detrás de Brasil y Argentina.", mv(265.91, 272.38, cam(-75, -2, 10500, 15, 0), "slowDrift"),
  [L("flag", 266.81, iso3="MEX", out=272.3), L("label", 266.9, lon=-102.5, lat=31, text="3.º México", size=36, out=272.3),
   L("flag", 270.19, iso3="BRA", out=272.3), L("label", 270.3, lon=-52, lat=-11, text="1.º Brasil", size=36, out=272.3),
   L("flag", 270.85, iso3="ARG", out=272.3), L("label", 270.95, lon=-65, lat=-36, text="2.º Argentina", size=32, out=272.3)],
  [fx(266.81, "pop", 0.35), fx(270.19, "pop", 0.35), fx(270.85, "pop", 0.35)])
CA7 = ["GTM", "BLZ", "SLV", "HND", "NIC", "CRI", "PAN"]
S("s052", 272.38, 278.94, "Centroamérica", "Toda Centroamérica junta, de Guatemala a Panamá, cabe casi cuatro veces dentro de México.", mv(272.4, 274.3, CAM_),
  [L("fill", 272.62, iso3=k, color="#ffd21f", opacity=0.5, dur=0.6, out=278.9) for k in CA7] +
  [L("label", 274.1, lon=-90.4, lat=15.6, text="Guatemala", size=26, out=278.9), L("label", 274.84, lon=-80.2, lat=8.6, text="Panamá", size=26, out=278.9),
   L("stat", 276.06, value=4, prefix="≈ ×", label="Centroamérica en México", pos="tr", dur=0.6, out=278.8)],
  [fx(272.4, "whoosh", 0.35), fx(276.06, "pop", 0.35)], src=("narración", "superficies oficiales (≈ 522.000 km²)"))
S("s053", 278.94, 285.71, "Colombia, Venezuela, Perú, Chile", "(frases revisadas: ver informe factual)", mv(278.94, 280.9, cam(-70, 0, 6800, 20, 0)),
  [L("border", 280.54, iso3="COL", color="#ffd21f", dur=0.6, out=285.6), L("border", 281.2, iso3="VEN", color="#ffd21f", dur=0.6, out=285.6),
   L("border", 283.32, iso3="PER", color="#2fe6ff", dur=0.6, out=285.6), L("border", 283.94, iso3="CHL", color="#2fe6ff", dur=0.6, out=285.6),
   L("label", 280.6, lon=-73, lat=4, text="Colombia", size=28, out=285.6), L("label", 281.3, lon=-66, lat=7.5, text="Venezuela", size=28, out=285.6),
   L("label", 283.4, lon=-75, lat=-9.5, text="Perú", size=28, out=285.6), L("label", 284.0, lon=-70.5, lat=-24, text="Chile", size=28, out=285.6)],
  [fx(280.54, "pop", 0.3), fx(283.32, "pop", 0.3)], conf=(0.3, 0.8), src=("narración (afirmación incorrecta, ver informe_factual.md)",))
S("s054", 285.71, 290.8, "México sobre Sudamérica", "Y si ponemos México sobre Sudamérica, ocupa un pedazo enorme del continente.", mv(285.71, 287.5, SAM),
  [L("moveShape", 286.0, iso3="MEX", flag=True, keys=[{"t": 286.27, "at": [-102.3, 23.9]}, {"t": 288.6, "at": [-61, -11]}], out=300.5)],
  [fx(286.3, "whoosh", 0.4)])
# ---- interludio 6 (290.8-299.8)
S("f116", 290.8, 294.4, "Sudamérica", "(interludio)", None, q=["Amazon river aerial", "Andes mountains road aerial", "Machu Picchu aerial"], caption=None)
S("f117", 294.4, 297.6, "océano", "(interludio)", None, q=["Pacific ocean aerial waves", "ocean aerial view drone", "airplane window clouds ocean"], caption=None)
S("s055", 297.6, 302.14, "a Asia", "Vamos a Asia.", mv(297.6, 301.0, ASIA), [L("label", 300.85, lon=105, lat=45, text="Asia", size=48, out=302.0)],
  [fx(297.6, "whoosh_long", 0.45)], tin={"type": "dissolve", "dur": 0.4})

# ============================ ASIA (299.8 - 326.2) ============================
TRAVEL3 = L("moveShape", 302.2, iso3="MEX", flag=True, out=342.5, keys=[
    {"t": 302.5, "at": [136.5, 37.5]}, {"t": 311.9, "at": [136.5, 37.5]}, {"t": 314.0, "at": [46.5, 33.5]},
    {"t": 338.0, "at": [46.5, 33.5]}, {"t": 340.4, "at": [11.0, 48.0]}])
S("s060", 302.14, 305.0, "Japón", "Japón, la tercera economía del mundo durante décadas,", mv(302.14, 305.0, ASIA, "slowDrift"),
  [L("border", 302.14, iso3="JPN", color="#ff3b30", dur=0.7, out=311.5), TRAVEL3, L("label", 302.3, lon=140, lat=44.5, text="Japón", size=34, out=311.5)],
  [fx(302.14, "pop", 0.35), fx(302.5, "whoosh_short", 0.35)])
S("f118", 305.0, 307.3, "Tokio", "cabe más de cinco veces...", None, q=["Tokyo aerial night", "Tokyo city aerial drone", "Shibuya crossing aerial"], caption="Tokio, Japón")
S("s061", 307.3, 311.64, "Japón ×5, Corea ×20", "en México. Corea del Sur, casi veinte veces.", mv(307.3, 309.0, cam(133, 36.5, 3400, 30, 0)),
  [L("stat", 307.3, value=5, prefix="+ ×", label="Japón en México", pos="tr", dur=0.5, out=308.4),
   L("border", 308.46, iso3="KOR", color="#ffd21f", dur=0.6, out=311.5), L("label", 308.6, lon=127.8, lat=36.2, text="Corea del Sur", size=26, out=311.5),
   L("stat", 309.66, value=20, prefix="≈ ×", label="Corea del Sur en México", pos="bl", dur=0.6, out=311.5)],
  [fx(307.3, "pop", 0.3), fx(309.66, "pop", 0.3)], tin={"type": "dissolve", "dur": 0.3}, src=("narración", "superficies oficiales"))
S("s062", 311.64, 317.21, "Oriente Medio", "Y todo Oriente Medio, desde Turquía hasta Irán, sigue siendo comparable a México en tamaño.", mv(311.7, 314.3, MIDE),
  [L("border", 313.2, iso3="TUR", color="#ffd21f", dur=0.6, out=317.1), L("label", 313.3, lon=35, lat=40.5, text="Turquía", size=30, out=317.1),
   L("border", 314.08, iso3="IRN", color="#ffd21f", dur=0.6, out=317.1), L("label", 314.2, lon=54, lat=32.5, text="Irán", size=30, out=317.1)],
  [fx(311.7, "whoosh", 0.4), fx(313.2, "pop", 0.3), fx(314.08, "pop", 0.3)])
# ---- interludio 7 (317.2-326.2)
S("f119", 317.21, 320.7, "Oriente Medio", "(interludio)", None, q=["Istanbul aerial drone", "Bosphorus aerial", "Middle East desert aerial"], caption=None)
S("f120", 320.7, 323.8, "carretera larga", "(interludio)", None, q=["long highway aerial desert", "road trip highway drone", "endless road aerial"], caption=None)
S("s063", 323.8, 326.89, "distancias", "(interludio)", mv(323.8, 326.89, MEXV, "earthApproach"), [L("border", 324.6, iso3="MEX", glow=1.2, dur=0.8, out=331.5)],
  [fx(323.8, "whoosh_long", 0.4)], tin={"type": "dissolve", "dur": 0.4})

# ============================ DISTANCIAS Y HUSOS (326.2 - 375.8) ============================
S("s070", 326.89, 331.6, "distancias", "Pero el tamaño no es solo superficie, también son distancias.", mv(326.89, 331.6, MEXV_T, "orbit", orbitDeg=18),
  [L("icon", 329.95, name="ruler", lon=-101, lat=24.5, color="#ffd21f", label="Distancias", out=331.5)], [fx(329.95, "pop", 0.35)])
S("s071", 331.6, 334.1, "Tijuana-Cancún", "De Tijuana a Cancún hay más distancia", mv(331.6, 332.6, MEXV),
  [L("marker", 331.74, lon=TIJ[0], lat=TIJ[1], label="Tijuana", out=334.0), L("marker", 332.33, lon=CAN[0], lat=CAN[1], label="Cancún", out=334.0),
   L("distance", 332.4, a=TIJ, b=CAN, text="3.236 KM", dur=0.9, out=334.0)], [fx(332.4, "draw_line", 0.35)])
S("s072", 334.1, 338.36, "Lisboa-Varsovia, Londres-Estambul", "que de Lisboa a Varsovia, más que de Londres a Estambul.", mv(333.5, 334.6, cam(10, 46, 4300, 25, 0)),
  [L("marker", 334.25, lon=LIS[0], lat=LIS[1], label="Lisboa", style="dot", out=338.3), L("marker", 334.95, lon=VAR[0], lat=VAR[1], label="Varsovia", style="dot", out=338.3),
   L("distance", 334.95, a=LIS, b=VAR, text="2.760 KM", dur=0.8, out=338.3),
   L("marker", 336.24, lon=LON[0], lat=LON[1], label="Londres", style="dot", out=338.3), L("marker", 336.89, lon=EST[0], lat=EST[1], label="Estambul", style="dot", out=338.3),
   L("distance", 336.89, a=LON, b=EST, text="2.500 KM", color="#2fe6ff", dur=0.8, out=338.3)],
  [fx(333.5, "whoosh", 0.35), fx(334.95, "draw_line", 0.3), fx(336.89, "draw_line", 0.3)], tin={"type": "dissolve", "dur": 0.4})
S("s073", 338.36, 342.86, "atraviesas Europa", "Atraviesas casi toda Europa y sigues sin salir de México.", mv(338.36, 342.86, EURW, "slowDrift"),
  [L("distance", 340.6, a=[-1.5, 44.5], b=[30.5, 47.0], text="TIJUANA → CANCÚN", color="#3dff8c", dur=1.0, out=342.8)], [fx(338.4, "whoosh", 0.35)])
ZONES = {"Noroeste": (["Baja California"], "#ff6b3d"), "Pacífico": (["Baja California Sur", "Sinaloa", "Sonora", "Nayarit"], "#ffd21f"),
         "Sureste": (["Quintana Roo"], "#2fe6ff")}
MXSTATES = ["Aguascalientes", "Baja California", "Baja California Sur", "Campeche", "Chiapas", "Chihuahua", "Coahuila", "Colima", "Distrito Federal", "Durango",
            "Guanajuato", "Guerrero", "Hidalgo", "Jalisco", "Michoacán", "Morelos", "México", "Nayarit", "Nuevo León", "Oaxaca", "Puebla", "Querétaro",
            "Quintana Roo", "San Luis Potosí", "Sinaloa", "Sonora", "Tabasco", "Tamaulipas", "Tlaxcala", "Veracruz", "Yucatán", "Zacatecas"]
zone_of = {s: z for z, (ss, _) in ZONES.items() for s in ss}
tz_layers = []
for s in MXSTATES:
    z = zone_of.get(s, "Centro"); col = ZONES[z][1] if z in ZONES else "#3dff8c"
    tz_layers.append(L("fill", 343.94, iso3="MEX", admin1=s, color=col, opacity=0.45, mode="fade", dur=0.6, out=350.4))
S("s074", 342.86, 345.28, "4 husos horarios", "Por eso México tiene cuatro husos horarios.", mv(342.86, 344.4, MEXV),
  tz_layers + [L("label", 344.1, lon=-115.4, lat=30.6, text="Noroeste", size=24, out=350.4), L("label", 344.2, lon=-109.2, lat=26.4, text="Pacífico", size=26, out=350.4),
               L("label", 344.3, lon=-100.5, lat=21.5, text="Centro", size=32, out=350.4), L("label", 344.4, lon=-88.0, lat=19.5, text="Sureste", size=24, out=350.4)],
  [fx(342.9, "whoosh", 0.35), fx(343.94, "map_reveal", 0.4)], src=("narración", "Ley del Sistema de Horario de los Estados Unidos Mexicanos (2022), simplificado"))
S("s075", 345.28, 350.55, "noche y atardecer", "cuando en Cancún ya es de noche, en Tijuana todavía está atardeciendo", mv(345.28, 350.55, MEXV_T, "orbit", orbitDeg=16),
  [L("icon", 347.39, name="moon", lon=CAN[0], lat=CAN[1] + 1.6, color="#2f3b8f", label="Cancún: noche", out=350.4),
   L("icon", 349.39, name="sunset", lon=TIJ[0] + 0.5, lat=TIJ[1] - 2.0, color="#ff8a3d", label="Tijuana: atardecer", out=350.4)],
  [fx(347.39, "pop", 0.35), fx(349.39, "pop", 0.35)])
S("s076", 350.55, 358.49, "11.122 km de costa", "y tiene 11.122 km de costa entre el Océano Pacífico, el Golfo de México y el Mar Caribe.", mv(350.55, 352.0, fitc([-120, 12, -84, 34], 30)),
  [L("border", 350.81, iso3="MEX", color="#2fe6ff", width=5, glow=1.4, dur=1.4, out=358.4),
   L("stat", 350.81, value=11122, suffix=" km", label="de costa", pos="tr", dur=1.2, out=358.4),
   L("label", 354.31, lon=-111, lat=17, text="Océano Pacífico", size=30, color="#bfe8ff", out=358.4),
   L("label", 355.63, lon=-92, lat=25, text="Golfo de México", size=30, color="#bfe8ff", out=358.4),
   L("label", 356.91, lon=-82.5, lat=16.5, text="Mar Caribe", size=30, color="#bfe8ff", out=358.4)],
  [fx(350.81, "draw_line", 0.4), fx(350.81, "tick_count", 0.25)], src=("narración", "INEGI: 11.122 km de litoral"))
S("s077", 358.49, 364.78, "costa en línea recta", "Si pusieras esa costa en línea recta, cruzaría el Atlántico de México a España y todavía sobraría.", mv(358.5, 360.5, ATL),
  [L("route", 360.61, coords=[VER, CAD, COAST_END], color="#2fe6ff", dur=2.8, label="11.122 km de costa", out=364.7),
   L("marker", 361.87, lon=VER[0], lat=VER[1], label="México", style="dot", out=364.7), L("marker", 362.45, lon=CAD[0], lat=CAD[1], label="España", style="dot", out=364.7)],
  [fx(358.5, "whoosh_long", 0.4), fx(360.61, "draw_line", 0.4), fx(363.23, "impact_soft", 0.35)], src=("narración", "distancia ortodrómica Veracruz–Cádiz 8.739 km"))
# ---- interludio 8 (364.8-375.8)
S("f121", 364.78, 368.4, "costa mexicana", "(interludio)", None, q=["Cancun beach aerial", "Tulum beach aerial", "Mexico Caribbean coast drone"], caption="Caribe mexicano")
S("f122", 368.4, 371.9, "Pacífico mexicano", "(interludio)", None, q=["Baja California coast aerial", "Cabo San Lucas aerial", "Mexico Pacific coast cliffs"], caption="Pacífico mexicano")
S("s080", 371.9, 378.7, "los estados", "Ahora viene lo más loco.", mv(371.9, 375.4, cam(-102, 24.5, 3400, 38, 0), "earthApproach"),
  [L("chapter", 376.4, title="Lo más loco", kicker="Los estados", dur=0.6, out=378.6)], [fx(371.9, "whoosh_long", 0.4), fx(376.4, "riser", 0.3)], tin={"type": "dissolve", "dur": 0.4})

# ============================ ESTADOS (378.7 - 428.1) ============================
STV = cam(-104, 25.5, 2300, 40, 0)
S("s081", 378.7, 383.97, "estados = países", "Los estados de México, por sí solos, son del tamaño de países enteros.", mv(378.7, 383.97, STV, "slowDrift"),
  [L("border", 378.82, iso3="MEX", admin1=s, color="#ffffff", width=1.6, glow=0.4, dur=1.2, out=413.4) for s in MXSTATES],
  [fx(378.8, "draw_line", 0.4)])
def statepair(id, a, b, state, tS, c, iso, tI, name, at, extra=(), fxs=()):
    S(id, a, b, f"{state} vs {name}", f"{state} — {name}", mv(a, a + 1.0, cam(at[0], at[1] - 1.2, 1900, 42, 0)),
      [L("fill", tS, iso3="MEX", admin1=state, color="#ffd21f", opacity=0.55, dur=0.5, out=b - 0.05), L("label", tS + 0.1, lon=c[0], lat=c[1] + 2.2, text=state, size=34, out=b - 0.05),
       L("moveShape", tI - 0.15, iso3=iso, flag=True, opacity=0.65, keys=[{"t": tI, "at": [at[0] + 5, at[1] + 5]}, {"t": tI + 1.0, "at": at}], label=name, out=b - 0.05)] + list(extra),
      [fx(tS, "pop", 0.35), fx(tI, "whoosh_short", 0.35)] + list(fxs), src=("narración", "INEGI; superficies oficiales"))
statepair("s082", 383.97, 390.49, "Chihuahua", 383.97, [-106.1, 28.6], "GBR", 390.6, "Reino Unido", [-106.1, 28.6],
          [L("stat", 386.71, value=247000, prefix="+", suffix=" km²", label="Chihuahua", pos="tr", dur=1.0, out=390.4)], [fx(386.71, "tick_count", 0.25)])
S("s082b", 390.49, 393.74, "Chihuahua > RU", "Es más grande que todo el Reino Unido.", None,
  [L("fill", 390.5, iso3="MEX", admin1="Chihuahua", color="#ffd21f", opacity=0.55, dur=0.01, out=393.7),
   L("moveShape", 390.5, iso3="GBR", flag=True, opacity=0.65, keys=[{"t": 390.6, "at": [-101.1, 33.6]}, {"t": 391.9, "at": [-106.1, 28.6]}], label="Reino Unido", out=393.7)],
  [fx(390.6, "whoosh_short", 0.35)])
# (la escena s082 ya cubre la entrada del estado; s082b trae el Reino Unido justo al decirlo)
SC[-2]["layers"] = [l for l in SC[-2]["layers"] if l["kind"] != "moveShape"]
statepair("s083", 393.74, 397.5, "Sonora", 393.74, [-110.7, 29.4], "URY", 396.06, "Uruguay", [-110.7, 29.4])
statepair("s084", 397.5, 405.13, "Coahuila", 397.5, [-102.0, 27.3], "NPL", 399.02, "Nepal", [-102.4, 28.0],
          [L("moveShape", 399.55, iso3="BGD", flag=True, opacity=0.65, keys=[{"t": 399.7, "at": [-96.5, 31.5]}, {"t": 400.7, "at": [-101.5, 26.4]}], label="Bangladés", out=405.0),
           L("card", 401.9, title="Bangladés", lines=["+170 millones de habitantes"], lineTimes=[402.0], icon="users", pos="tr", dur=0.4, out=405.0)],
          [fx(399.7, "whoosh_short", 0.3)])
statepair("s085", 405.13, 408.11, "Durango", 405.13, [-104.8, 24.6], "NIC", 406.49, "Nicaragua", [-104.8, 24.6])
statepair("s086", 408.11, 411.19, "Oaxaca", 408.11, [-96.6, 17.1], "PRT", 409.71, "Portugal", [-96.6, 17.1])
statepair("s087", 411.19, 413.44, "Jalisco", 411.25, [-103.6, 20.4], "PAN", 412.94, "Panamá", [-103.6, 20.4])
S("s088", 413.44, 418.13, "el mar", "Y todavía hay un México que casi nadie ve, el mar.", mv(413.5, 416.0, fitc([-122, 9, -82, 34], 25)),
  [L("region", 417.42, eez="MEX", color="#2fe6ff", opacity=0.35, dur=1.0, out=448.0)], [fx(413.5, "whoosh", 0.35), fx(417.42, "map_reveal", 0.45)])
# ---- interludio 9 (418.1-428.1)
S("f123", 418.13, 421.6, "océano", "(interludio)", None, q=["ocean waves aerial drone", "deep blue sea aerial", "Pacific ocean waves"], caption=None)
S("f124", 421.6, 425.0, "ballenas Baja California", "(interludio)", None, q=["humpback whale breaching", "whale Baja California", "Sea of Cortez aerial"], caption=None)
S("s089", 425.0, 428.7, "ZEE", "(interludio)", mv(425.0, 428.7, fitc([-122, 9, -82, 34], 30), "orbit", orbitDeg=12), [L("border", 425.2, iso3="MEX", dur=0.6, out=448.0)],
  [fx(425.0, "swish_soft", 0.35)], tin={"type": "dissolve", "dur": 0.4})

# ============================ EL MAR Y EL TOTAL (428.1 - 457.1) ============================
S("s090", 428.7, 434.03, "3 M km² de mar", "México tiene más de 3 millones de kilómetros cuadrados de mar bajo su control.", mv(428.7, 434.03, fitc([-122, 9, -82, 34], 30), "slowDrift"),
  [L("stat", 429.75, value=3, prefix="+", suffix=" M km²", label="de mar bajo su control", pos="tr", dur=1.0, out=433.9),
   L("card", 430.5, title="Zona económica exclusiva", lines=["200 millas náuticas (dibujo aprox.)"], lineTimes=[431.0], icon="anchor", pos="bl", dur=0.4, out=433.9)],
  [fx(429.75, "tick_count", 0.25)], src=("narración", "Marine Regions (VLIZ): ZEE de México ≈ 3,15 M km²"))
S("s091", 434.03, 441.19, "total 5 M", "Si lo sumas a su territorio, la superficie total de México supera los 5 millones de km².", None,
  [L("fill", 434.85, iso3="MEX", color="#3dff8c", opacity=0.45, dur=0.6, out=448.0),
   L("stat", 438.09, value=5, prefix="+", suffix=" M km²", label="superficie total", pos="tr", dur=1.0, out=441.1)],
  [fx(434.85, "pop", 0.3), fx(438.09, "impact_soft", 0.4)])
S("s092", 441.19, 448.14, "más que la UE y la India", "Eso es más que toda la Unión Europea, más que la India, un país gigante que en los mapas parece mediano.", mv(441.2, 442.6, fitc([-125, 2, -78, 38], 25)),
  [L("card", 442.59, title="Más que…", lines=["Unión Europea · 4,2 M km²", "India · 3,3 M km²"], lineTimes=[442.6, 444.3], icon="scale", pos="bl", dur=0.4, out=448.0),
   L("moveShape", 444.1, iso3="IND", flag=True, opacity=0.6, keys=[{"t": 444.29, "at": [-95, 34]}, {"t": 445.6, "at": [-104, 20]}], label="India", out=448.0)],
  [fx(444.29, "whoosh", 0.35)], src=("narración", "superficies oficiales"))
# ---- interludio 10 (448.1-457.1)
S("f125", 448.14, 451.6, "México", "(interludio)", None, q=["Mexico City night aerial", "Mexico City aerial sunset", "Zocalo Mexico City aerial"], caption="Ciudad de México")
S("f126", 451.6, 455.0, "México paisaje", "(interludio)", None, q=["Mexico landscape aerial", "Oaxaca mountains aerial", "Chichen Itza aerial"], caption=None)
S("s093", 455.0, 457.72, "México en el globo", "(interludio)", mv(455.0, 457.72, cam(-90, 20, 15000, 5, 0), "globalReveal"),
  [L("fill", 455.1, iso3="MEX", color="#3dff8c", opacity=0.5, dur=0.6, out=459.3)], [fx(455.0, "whoosh_long", 0.4)], tin={"type": "dissolve", "dur": 0.4})

# ============================ CIERRE (457.1 - 481.7) ============================
MERC3 = L("mercator", 459.36, dur=0.4, out=465.5, morph=[{"t": 459.3, "k": 1}, {"t": 462.2, "k": 1}, {"t": 463.6, "k": 0}],
          highlights=[{"iso3": "MEX", "t": 460.0, "color": "#ffd21f", "label": "México", "out": 465.5}], centerLon=-20)
S("s100", 457.72, 465.58, "es el mapa", "Así que la próxima vez que veas un mapa y México te parezca pequeño, recuerda, no es México, es el mapa.", None,
  [MERC3, L("stamp", 463.04, text="No es México", color="#ffffff", size=90, pos="top", rotate=-3, dur=0.4, out=465.4),
   L("stamp", 464.22, text="Es el mapa", color="#ffd21f", size=120, pos="bottom", rotate=4, dur=0.5, out=465.4)],
  [fx(459.36, "swish_soft", 0.35), fx(464.22, "impact_deep", 0.5)])
S("s101", 465.58, 473.91, "tu turno", "Y ahora te toca a ti. ¿Qué estado de México crees que es el más subestimado? Te leo en los comentarios.", mv(465.6, 467.6, STV),
  [L("fill", 467.75 + (i % 8) * 0.06, iso3="MEX", admin1=s, color=["#ffd21f", "#3dff8c", "#2fe6ff", "#ff6b3d"][i % 4], opacity=0.45, mode="fade", dur=0.5, out=473.8)
   for i, s in enumerate(MXSTATES)] +
  [L("card", 468.6, title="¿Qué estado es el más subestimado?", lines=["Te leo en los comentarios"], lineTimes=[471.65], icon="message-circle", pos="tr", dur=0.4, out=473.8)],
  [fx(465.6, "whoosh", 0.35), fx(467.75, "map_reveal", 0.4)], tin={"type": "dissolve", "dur": 0.4})
S("s102", 473.91, 481.67, "suscríbete", "Y si quieres descubrir qué tiene cada país, suscríbete a ¿Qué tiene? Porque esto apenas empieza.", mv(473.91, 481.67, cam(-60, 20, 21000, 0, 0), "globalReveal"),
  [L("flag", 474.95, iso3=k, out=481.6) for k in ["MEX", "USA", "BRA", "ARG", "CAN"]] +
  [L("card", 476.51, title="¿Qué tiene?", lines=["Suscríbete"], lineTimes=[476.8], icon="bell", pos="right", accent="#ff3b30", dur=0.4, out=481.6)],
  [fx(473.95, "whoosh_long", 0.4), fx(476.51, "pop", 0.4)])

# --------- remapeo de tiempos (storyboard escrito sobre el alargamiento v1 -> alargamiento actual)
from remap import remap
TKEYS = {"t", "t0", "t1", "start", "end", "out"}
def _rm(o, parent=None):
    if isinstance(o, dict):
        for k, v in list(o.items()):
            if k in TKEYS and isinstance(v, (int, float)): o[k] = remap(v)
            elif k == "lineTimes": o[k] = [remap(x) for x in v]
            else: _rm(v, k)
    elif isinstance(o, list):
        for x in o: _rm(x, parent)
_rm(SC)

# --------- comprobaciones y escritura
SC.sort(key=lambda s: s["start"])
for a, b in zip(SC, SC[1:]):
    assert abs(a["end"] - b["start"]) < 1e-6, (a["id"], a["end"], b["id"], b["start"])
dur = json.loads((W / "retime.json").read_text())["new_duration"]
SC[-1]["end"] = round(dur, 3)
sb = {"meta": {"title": "El tamaño real de México", "fps": 60, "width": 1920, "height": 1080, "duration": round(dur, 3),
               "narration": "work/mexico/narration.wav", "burnSubtitles": False, "subtitles": "work/mexico/subtitles.srt", "language": "es"},
      "patches": [], "scenes": SC}
old = W / "storyboard_v1.json"
if old.exists():   # conserva clips ya aprobados y parches
    o = json.loads(old.read_text()); om = {s["id"]: s for s in o["scenes"]}
    for s in SC:
        if s["id"] in om and om[s["id"]].get("media"):
            s["media"] = om[s["id"]]["media"]; s["type"] = om[s["id"]]["type"]
    # los parches se recalculan (06_patches) con la nueva imagen Sentinel-2
    if o["meta"].get("mix"): sb["meta"]["mix"] = o["meta"]["mix"]
(W / "storyboard.json").write_text(json.dumps(sb, ensure_ascii=False, indent=1))
fs = [s for s in SC if s.get("footageSlot")]
print(f"{len(SC)} escenas, {len(fs)} huecos de vídeo real ({sum(s['end'] - s['start'] for s in fs):.0f} s), duración {dur:.1f} s")
