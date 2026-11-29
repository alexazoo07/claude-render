# Traduce tiempos del storyboard v1 (retime_v1.json) al nuevo alargamiento (retime.json) pasando por el audio original.
import json
from pathlib import Path
_D = Path(__file__).parent
def _load(n):
    r = json.loads((_D / n).read_text()); return r["map"]
OLD, NEW = _load("retime_v1.json"), _load("retime.json")

def _orig_to_new(o):
    for a, b, sh in NEW:
        if o <= b + 1e-6: return o + sh
    return o + NEW[-1][2]

def _new_gap_at(o):
    """hueco nuevo (inicio, fin) en el corte original más cercano a o"""
    best = min(range(len(NEW) - 1), key=lambda i: abs(NEW[i][1] - o))
    a = NEW[best][1] + NEW[best][2]; b = NEW[best + 1][0] + NEW[best + 1][2]
    return a, b

def remap(t):
    for i, (a, b, sh) in enumerate(OLD):
        s0, s1 = a + sh, b + sh
        if s0 - 1e-6 <= t <= s1 + 1e-6: return round(_orig_to_new(t - sh), 3)
        if i + 1 < len(OLD):
            g0, g1 = s1, OLD[i + 1][0] + OLD[i + 1][2]
            if s1 < t < g1:
                u = (t - g0) / max(1e-6, g1 - g0)
                n0, n1 = _new_gap_at(b)
                return round(n0 + u * (n1 - n0), 3)
    return round(_orig_to_new(t - OLD[-1][2]), 3)
