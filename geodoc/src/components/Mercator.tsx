// Mapa plano a pantalla completa que se deforma en directo entre equirectangular (k=0) y Mercator (k=1).
// La textura satelital se reproyecta fila a fila (solo cambia la latitud), así que es rápido y exacto.
import React, {useLayoutEffect, useRef} from 'react';
import type {Layer, LonLat} from '../types';
import type {GeoDB} from '../engine/geo';
import {polygonsOf} from '../engine/geo';
import {FONTS, PALETTE} from '../engine/palette';

type L = Extract<Layer, {kind: 'mercator'}>;
const D2R = Math.PI / 180;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eio = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const mercDeg = (phi: number) => Math.log(Math.tan(Math.PI / 4 + (clamp(phi, -85, 85) * D2R) / 2)) / D2R;
const invMerc = (y: number) => (2 * Math.atan(Math.exp(y * D2R)) - Math.PI / 2) / D2R;

// fondo reproyectado en caché (se reutiliza mientras no cambie la proyección)
const baseCache: {key: string; cv: HTMLCanvasElement | null} = {key: '', cv: null};

export const morphK = (l: L, t: number) => {
  const m = l.morph ?? [{t: l.t, k: 1}];
  if (t <= m[0].t) return m[0].k;
  for (let i = 1; i < m.length; i++) if (t <= m[i].t) return m[i - 1].k + (m[i].k - m[i - 1].k) * eio((t - m[i - 1].t) / (m[i].t - m[i - 1].t));
  return m[m.length - 1].k;
};

// cámara del mapa plano: fotogramas clave {t, lon, lat, zoom} con interpolación suave (zoom geométrico)
export const mercView = (l: L, t: number) => {
  const v = l.view;
  if (!v || !v.length) return null;
  if (t <= v[0].t) return v[0];
  for (let i = 1; i < v.length; i++)
    if (t <= v[i].t) {
      const a = v[i - 1], b = v[i], u = eio((t - a.t) / Math.max(0.001, b.t - a.t));
      return {t, lon: a.lon + (b.lon - a.lon) * u, lat: a.lat + (b.lat - a.lat) * u, zoom: Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * u)};
    }
  const z = v[v.length - 1];
  // deriva lenta al final para que nunca quede quieto
  return {...z, zoom: z.zoom * (1 + 0.012 * (t - z.t))};
};

export const MercatorMap: React.FC<{l: L; t: number; alpha: number; db: GeoDB; img: HTMLImageElement | null; w: number; h: number}> = ({l, t, alpha, db, img, w, h}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const k = morphK(l, t);
  const F = (phi: number) => (1 - k) * phi + k * mercDeg(phi);
  const PMIN = -58, PMAX = 82;
  const vw = mercView(l, t);
  const s = ((h * 0.98) / (F(PMAX) - F(PMIN))) * (vw?.zoom ?? 1);
  const mid = vw ? F(vw.lat) : (F(PMAX) + F(PMIN)) / 2;
  const c = vw ? vw.lon : l.centerLon ?? -15;
  const X = (lon: number) => w / 2 + (((lon - c + 540) % 360) - 180) * s;
  const Y = (lat: number) => h / 2 - (F(lat) - mid) * s;
  const invF = (f: number) => {
    let lo = -89.9, hi = 89.9;
    for (let i = 0; i < 40; i++) {
      const m = (lo + hi) / 2;
      if (F(m) < f) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d')!;
    // fondo (textura reproyectada + retícula + fronteras) en caché por valor de k: solo se recalcula si cambia la proyección
    const bkey = `${w}x${h}|${c.toFixed(4)}|${mid.toFixed(4)}|${s.toFixed(4)}|${k.toFixed(4)}|${!!img}`;
    if (baseCache.key === bkey && baseCache.cv) {
      ctx.drawImage(baseCache.cv, 0, 0);
    } else {
      const bc = baseCache.cv && baseCache.cv.width === w ? baseCache.cv : document.createElement('canvas');
      bc.width = w; bc.height = h;
      const b = bc.getContext('2d')!;
      drawBase(b);
      baseCache.cv = bc; baseCache.key = bkey;
      ctx.drawImage(bc, 0, 0);
    }
    drawDynamic(ctx);
  });
  function drawBase(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = PALETTE.oceanDeep;
    ctx.fillRect(0, 0, w, h);
    if (img) {
      const IW = img.naturalWidth, IH = img.naturalHeight;
      const x0 = w / 2 + (-180 - c) * s;
      const span = 360 * s;
      for (let y = 0; y < h; y++) {
        const phi = invF((h / 2 - y - 0.5) / s + mid);
        if (phi < -85 || phi > 85) continue;
        const sy = Math.min(IH - 1, Math.max(0, ((90 - phi) / 180) * IH));
        for (let rep = -1; rep <= 1; rep++) {
          const dx = x0 + rep * span;
          if (dx > w || dx + span < 0) continue;
          ctx.drawImage(img, 0, sy, IW, 1, dx, y, span, 1.6);
        }
      }
    }
    // retícula: los paralelos se separan hacia los polos al pasar a Mercator
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.2;
    for (let lat = -40; lat <= 80; lat += 20) {
      ctx.beginPath();
      ctx.moveTo(0, Y(lat));
      ctx.lineTo(w, Y(lat));
      ctx.stroke();
    }
    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath();
      ctx.moveTo(X(lon), 0);
      ctx.lineTo(X(lon), h);
      ctx.stroke();
    }
    drawBase2(ctx);
  }
  function pathPolys(ctx: CanvasRenderingContext2D, polys: LonLat[][][]) {
      ctx.beginPath();
      for (const poly of polys)
        for (const ring of poly) {
          let px = 0;
          ring.forEach(([lo, la], i) => {
            const x = X(lo), y = Y(clamp(la, -85, 85));
            if (i === 0 || Math.abs(x - px) > w / 2) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            px = x;
          });
        }
  }
  function drawBase2(ctx: CanvasRenderingContext2D) {
    // fronteras suaves de todos los países
    ctx.strokeStyle = 'rgba(230,240,255,0.22)';
    ctx.lineWidth = 1;
    for (const key of Object.keys(db.countries)) {
      pathPolys(ctx, polygonsOf(db.countries[key].g));
      ctx.stroke();
    }
  }
  function drawDynamic(ctx: CanvasRenderingContext2D) {
    // círculos de Tissot: círculos IGUALES en la Tierra; en Mercator crecen con la latitud
    if (l.tissot && t >= l.tissot.t && t <= (l.tissot.out ?? 1e9)) {
      const a = clamp((t - l.tissot.t) / 0.6) * clamp(((l.tissot.out ?? 1e9) - t) / 0.4);
      ctx.save();
      ctx.globalAlpha = a;
      for (const lat of [-45, -20, 0, 20, 45, 65])
        for (let lon = -170; lon < 180; lon += 40) {
          const ring: LonLat[] = [];
          for (let q = 0; q <= 40; q++) {
            const br = (q / 40) * 2 * Math.PI, d = 4.5 * D2R, la1 = lat * D2R, lo1 = lon * D2R;
            const la2 = Math.asin(Math.sin(la1) * Math.cos(d) + Math.cos(la1) * Math.sin(d) * Math.cos(br));
            const lo2 = lo1 + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(la1), Math.cos(d) - Math.sin(la1) * Math.sin(la2));
            ring.push([lo2 / D2R, la2 / D2R]);
          }
          pathPolys(ctx, [[ring]]);
          ctx.fillStyle = 'rgba(255,59,48,0.55)';
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      ctx.restore();
    }
    // países resaltados
    for (const hl of l.highlights ?? []) {
      const cc = db.countries[hl.iso3];
      if (!cc || t < hl.t || t > (hl.out ?? 1e9)) continue;
      const a = eio(clamp((t - hl.t) / 0.5)) * clamp(((hl.out ?? 1e9) - t) / 0.4);
      ctx.save();
      ctx.globalAlpha = a * 0.6;
      ctx.fillStyle = hl.color ?? PALETTE.highlight;
      pathPolys(ctx, polygonsOf(cc.g));
      ctx.fill('evenodd');
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = hl.color ?? PALETTE.highlight;
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.restore();
    }
    // ruta loxodrómica (recta en Mercator) con barco
    if (l.ship && t >= l.ship.t) {
      const u = eio(clamp((t - l.ship.t) / (l.ship.dur ?? 3)));
      const [a, b] = [l.ship.from, l.ship.to];
      const pts: [number, number][] = [];
      for (let q = 0; q <= 60 * u; q++) {
        const v = q / 60;
        const la = invMerc(mercDeg(a[1]) + (mercDeg(b[1]) - mercDeg(a[1])) * v);
        pts.push([X(a[0] + (b[0] - a[0]) * v), Y(la)]);
      }
      ctx.save();
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -(t - l.ship.t) * 40;
      ctx.strokeStyle = PALETTE.cold;
      ctx.lineWidth = 4;
      ctx.shadowColor = PALETTE.cold;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      ctx.restore();
      const [hx, hy] = pts[pts.length - 1] ?? [X(a[0]), Y(a[1])];
      ctx.beginPath();
      ctx.arc(hx, hy, 11, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.cold;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  const marks = (l.marks ?? []).filter((m) => t >= m.t && t <= (m.out ?? 1e9));
  const labels = (l.highlights ?? []).filter((hl) => hl.label && t >= hl.t && t <= (hl.out ?? 1e9) && db.countries[hl.iso3]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: alpha}}>
      <canvas ref={ref} width={w} height={h} style={{position: 'absolute', inset: 0}} />
      {labels.map((hl) => {
        const cc = db.countries[hl.iso3];
        const a = clamp((t - hl.t - 0.15) / 0.4) * clamp(((hl.out ?? 1e9) - t) / 0.4);
        const sc = 0.7 + 0.3 * eio(clamp((t - hl.t - 0.15) / 0.4));
        return (
          <div key={hl.iso3} style={{position: 'absolute', left: X(cc.c[0]), top: Y(cc.c[1]), transform: `translate(-50%,-50%) scale(${sc})`, opacity: a, fontFamily: FONTS.heavy, fontWeight: 800, fontSize: 34, letterSpacing: '0.1em', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>
            {hl.label!.toUpperCase()}
          </div>
        );
      })}
      {marks.map((m, i) => {
        const a = clamp((t - m.t) / 0.3) * clamp(((m.out ?? 1e9) - t) / 0.4);
        return (
          <div key={'m' + i} style={{position: 'absolute', left: X(m.lon), top: Y(m.lat), transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * a})`, opacity: a, fontFamily: FONTS.heavy, fontWeight: 800, fontSize: 34, letterSpacing: '0.1em', color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>
            {m.text.toUpperCase()}
          </div>
        );
      })}
      <div style={{position: 'absolute', right: 40, bottom: 30, fontFamily: FONTS.body, fontWeight: 700, fontSize: 22, color: PALETTE.textDim, letterSpacing: '0.2em'}}>
        {k > 0.5 ? 'PROYECCIÓN MERCATOR' : 'PROYECCIÓN EQUIRECTANGULAR'}
      </div>
    </div>
  );
};
