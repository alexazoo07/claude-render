import {SCRIPT, NAME, OPP} from '../src/v44/data44';
import TL from '../src/v44/tl44.json';
const fmt = (f: number) => { const s = Math.floor(f / 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
SCRIPT.forEach((e: any, i) => console.log(fmt(TL.segs[i].from), e.kind, e.region, e.k ? NAME[e.k] : (e.title || ''), (e.keys || []).map((k: string) => NAME[k]).join(', ')));
const c: any = {}; for (const k in OPP) (c[OPP[k].cat] = c[OPP[k].cat] || []).push(NAME[k]);
for (const k of ['PAN', 'MIE', 'RES']) console.log(k, c[k].join(', '));
for (const k of ['BRA','URY','CHL','CRI','MEX','CHE','IRL','ENG','ESP','DEU','FRA','SAU','KOR','CMR','EGY']) { const o = OPP[k]; console.log(k, o.p, 'ARG', o.ol, 'E', o.d, 'R', o.ow, o.cat); }
