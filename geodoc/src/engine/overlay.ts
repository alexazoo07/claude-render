// Dibujo de capas geográficas sobre un lienzo equirectangular que se proyecta sobre el globo.
// Al vivir en la superficie, todo (fronteras, rutas, etiquetas "en el suelo") se mantiene
// perfectamente anclado y recibe la perspectiva de la cámara sin cálculos extra.
import type {Layer, LonLat} from '../types';
import {anchorOf, countryGeom, findRegion, findRiver, GeoDB, geomBBox, polygonsOf} from './geo';
import {haversineKm, slerpLL, toXYZ} from './camera';
import * as THREE from 'three';

// ---------- mover una silueta por la esfera a tamaño real ----------
const D2R = Math.PI / 180;
const toLL = (v: THREE.Vector3): LonLat => [Math.atan2(-v.z, v.x) / D2R, Math.asin(Math.max(-1, Math.min(1, v.y))) / D2R];
export const moveQuat = (from: LonLat, to: LonLat, rotDeg = 0) => {
  const A = toXYZ(from[0], from[1]), B = toXYZ(to[0], to[1]);
  const q = new THREE.Quaternion().setFromUnitVectors(A, B);
  if (rotDeg) q.premultiply(new THREE.Quaternion().setFromAxisAngle(B, rotDeg * D2R));
  return q;
};
// anillos continuos en longitud (sin saltos de 360° al cruzar el antimeridiano: evitaba "aros" atravesando el globo)
const unwrapRing = (ring: LonLat[]): LonLat[] => {
  const out: LonLat[] = [];
  let prev = 0;
  ring.forEach(([lo, la], i) => {
    let x = lo;
    if (i) { while (x - prev > 180) x -= 360; while (x - prev < -180) x += 360; }
    out.push([x, la]); prev = x;
  });
  return out;
};
export const rotateGeom = (polys: LonLat[][][], from: LonLat, to: LonLat, rotDeg = 0): LonLat[][][] => {
  const q = moveQuat(from, to, rotDeg);
  const v = new THREE.Vector3();
  return polys.map((poly) => {
    const rings = poly.map((ring) => unwrapRing(ring.map(([x, y]) => toLL(v.copy(toXYZ(x, y)).applyQuaternion(q)))));
    // agujeros alineados con su anillo exterior
    const c0 = rings[0].reduce((a, p) => a + p[0], 0) / rings[0].length;
    return rings.map((r, k) => {
      if (!k) return r;
      const c = r.reduce((a, p) => a + p[0], 0) / r.length;
      const d = Math.round((c0 - c) / 360) * 360;
      return d ? r.map(([x, y]) => [x + d, y] as LonLat) : r;
    });
  });
};
const eioS = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const moveShapePos = (keys: {t: number; at: LonLat; rot?: number}[], t: number): {at: LonLat; rot: number; moving: number} => {
  if (t <= keys[0].t) return {at: keys[0].at, rot: keys[0].rot ?? 0, moving: 0};
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i].t) {
      const a = keys[i - 1], b = keys[i];
      const u = (t - a.t) / Math.max(0.001, b.t - a.t), e = eioS(u);
      return {at: slerpLL(a.at, b.at, e), rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * e, moving: Math.sin(Math.PI * u)};
    }
  }
  const k = keys[keys.length - 1];
  return {at: k.at, rot: k.rot ?? 0, moving: 0};
};
// polígonos de una silueta desplazada (50m: ligera) + su caja
export const movedPolys = (db: GeoDB, iso3: string, admin1: string | undefined, at: LonLat, rot: number) => {
  const g = admin1 ? countryGeom(db, iso3, false, admin1) : db.countries[iso3]?.g;
  const anchor = anchorOf(db, iso3, admin1);
  if (!g || !anchor) return null;
  return rotateGeom(polygonsOf(g), anchor, at, rot);
};
import {PALETTE} from './palette';

export type OverlayCtx = {
  ctx: CanvasRenderingContext2D;
  cw: number;
  ch: number;
  bbox: [number, number, number, number];
  t: number;
  sceneEnd: number;
  db: GeoDB;
  texPerPx: number; // texels del lienzo por píxel de pantalla en el centro del encuadre
  hi: boolean;
  img: (src: string) => HTMLImageElement | null;
};

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = (u: number) => 1 - Math.pow(1 - u, 3);
const easeInOut = (u: number) => 1 - Math.pow(1 - u, 2.2); // dibujo: arranca con decisión y frena al final

export const layerProgress = (l: Layer, t: number, sceneEnd: number) => {
  const dur = l.dur ?? 0.8;
  const p = clamp((t - l.t) / dur);
  const out = l.out ?? sceneEnd;
  const fo = clamp((out - t) / 0.35);
  return {p, alpha: Math.min(clamp((t - l.t) / 0.25), fo), active: t >= l.t && t <= out + 0.01};
};

export const layerAnimating = (l: Layer, t: number, sceneEnd: number) => {
  const dur = l.dur ?? 0.8;
  const out = l.out ?? sceneEnd;
  const pulsing = (l.kind === 'moveShape' && t >= l.keys[0].t && t <= l.keys[l.keys.length - 1].t + 0.1) || (l.kind === 'border' && l.pulse) || (l.kind === 'marker' && (l.style ?? 'pulse') === 'pulse') || (l.kind === 'route' && l.dashed) || l.kind === 'heat';
  return (t >= l.t - 0.02 && t <= l.t + dur + 0.3) || (t >= out - 0.4 && t <= out + 0.02) || (pulsing && t >= l.t && t <= out);
};

// ---------- bandera "calcomanía": se pega a la silueta en su sitio original y viaja con ella por la esfera ----------
// (así no se estira al subir de latitud ni gira de forma rara; el muestreo es por rejilla + interpolación, barato)
const flagRaster = new Map<string, {w: number; h: number; d: Uint8ClampedArray}>();
const decalCanvas: {cv: HTMLCanvasElement | null} = {cv: null};
const flagDecal = (im: HTMLImageElement, home: LonLat, hb: number[], q: THREE.Quaternion, bx: number[], X: (x: number) => number, Y: (y: number) => number,
                   W: number, N: number, kx: number, ky: number, sh: number): HTMLCanvasElement | null => {
  const bw = bx[2] - bx[0], bh = bx[3] - bx[1];
  if (bw < 2 || bh < 2) return null;
  let fr = flagRaster.get(im.src);
  if (!fr) {
    const c = document.createElement('canvas'); c.width = 800; c.height = 600;
    const g = c.getContext('2d')!; g.drawImage(im, 0, 0, 800, 600);
    fr = {w: 800, h: 600, d: g.getImageData(0, 0, 800, 600).data}; flagRaster.set(im.src, fr);
  }
  const sc = Math.min(1, 1400 / Math.max(bw, bh));
  const ow = Math.max(2, Math.round(bw * sc)), oh = Math.max(2, Math.round(bh * sc));
  const cv = decalCanvas.cv ?? (decalCanvas.cv = document.createElement('canvas'));
  cv.width = ow; cv.height = oh;
  const g = cv.getContext('2d')!;
  const out = g.createImageData(ow, oh);
  // marco local de la silueta en su sitio: km este/norte, bandera 4:3 cubriendo la caja
  const latc = home[1], cl = Math.cos(latc * D2R);
  const ex = (hb[2] - hb[0]) * cl, ny = hb[3] - hb[1];
  const fw = Math.max(ex, ny * 4 / 3), fh = fw * 3 / 4;
  const cx0 = ((hb[0] + hb[2]) / 2 - home[0]) * cl, cy0 = (hb[1] + hb[3]) / 2 - home[1];
  const qi = q.clone().invert();
  const v = new THREE.Vector3();
  const STEP = 8, gw = Math.ceil(ow / STEP) + 1, gh = Math.ceil(oh / STEP) + 1;
  const GU = new Float32Array(gw * gh), GV = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++)
    for (let i = 0; i < gw; i++) {
      const px_ = bx[0] + (i * STEP) / sc, py_ = bx[1] + (j * STEP) / sc;
      const lon = W + px_ / kx - sh, lat = N - py_ / ky;
      const [hl, ha] = toLL(v.copy(toXYZ(lon, lat)).applyQuaternion(qi));
      let dl = hl - home[0]; while (dl > 180) dl -= 360; while (dl < -180) dl += 360;
      GU[j * gw + i] = (dl * cl - cx0) / fw + 0.5;
      GV[j * gw + i] = 0.5 - (ha - home[1] - cy0) / fh;
    }
  const D = out.data, F = fr.d, FW = fr.w, FH = fr.h;
  for (let y = 0; y < oh; y++) {
    const gy = y / STEP, j0 = Math.min(gh - 2, Math.floor(gy)), ty = gy - j0;
    for (let x = 0; x < ow; x++) {
      const gx = x / STEP, i0 = Math.min(gw - 2, Math.floor(gx)), tx = gx - i0;
      const k = j0 * gw + i0;
      const u = (GU[k] * (1 - tx) + GU[k + 1] * tx) * (1 - ty) + (GU[k + gw] * (1 - tx) + GU[k + gw + 1] * tx) * ty;
      const w = (GV[k] * (1 - tx) + GV[k + 1] * tx) * (1 - ty) + (GV[k + gw] * (1 - tx) + GV[k + gw + 1] * tx) * ty;
      const sx = Math.min(FW - 1, Math.max(0, (u * FW) | 0)), sy = Math.min(FH - 1, Math.max(0, (w * FH) | 0));
      const si = (sy * FW + sx) * 4, di = (y * ow + x) * 4;
      D[di] = F[si]; D[di + 1] = F[si + 1]; D[di + 2] = F[si + 2]; D[di + 3] = 255;
    }
  }
  g.putImageData(out, 0, 0);
  return cv;
};

export function drawOverlay(o: OverlayCtx, layers: Layer[]) {
  const {ctx, cw, ch, bbox} = o;
  const [W, S, E, N] = bbox;
  const X = (lon: number) => ((lon - W) / (E - W)) * cw;
  const Y = (lat: number) => ((N - lat) / (N - S)) * ch;
  const kx = cw / (E - W), ky = ch / (N - S);
  const aniso = (lat: number) => kx / (ky * Math.max(0.05, Math.cos((lat * Math.PI) / 180))); // corrige el estiramiento equirectangular
  const px = (screenPx: number) => Math.max(screenPx * o.texPerPx, screenPx * 0.35); // grosor en texels para N px de pantalla
  ctx.clearRect(0, 0, cw, ch);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const pathPolys = (polys: LonLat[][][]) => {
    ctx.beginPath();
    for (const poly of polys)
      for (const ring0 of poly) {
        // anillos que cruzan el antimeridiano (Aleutianas, Chukotka, Fiyi): se desenrollan y se dibuja también la copia ±360
        const ring = unwrapRing(ring0);
        let mn = 1e9, mx = -1e9;
        for (const [x] of ring) { mn = Math.min(mn, x); mx = Math.max(mx, x); }
        const shifts = [0];
        if (mx > 180) shifts.push(-360);
        if (mn < -180) shifts.push(360);
        for (const sh of shifts) {
          ring.forEach(([lo, la], i) => (i ? ctx.lineTo(X(lo + sh), Y(la)) : ctx.moveTo(X(lo + sh), Y(la))));
          ctx.closePath();
        }
      }
  };
  const ringLen = (polys: LonLat[][][]) => {
    let L = 0;
    for (const poly of polys) for (const ring of poly) for (let i = 1; i < ring.length; i++) L += Math.hypot(X(ring[i][0]) - X(ring[i - 1][0]), Y(ring[i][1]) - Y(ring[i - 1][1]));
    return L;
  };
  const glowStroke = (color: string, w: number, glow: number, alpha: number) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = color;
    for (const [m, a] of [[7, 0.06], [4, 0.12], [2.2, 0.25]] as const) {
      if (glow <= 0) break;
      ctx.globalAlpha = a * alpha * glow;
      ctx.lineWidth = w * m;
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
    ctx.restore();
  };
  const polyline = (pts: LonLat[]) => {
    ctx.beginPath();
    pts.forEach(([lo, la], i) => (i ? ctx.lineTo(X(lo), Y(la)) : ctx.moveTo(X(lo), Y(la))));
  };
  const plen = (pts: LonLat[]) => {
    let L = 0;
    for (let i = 1; i < pts.length; i++) L += Math.hypot(X(pts[i][0]) - X(pts[i - 1][0]), Y(pts[i][1]) - Y(pts[i - 1][1]));
    return L;
  };
  // texto apoyado en el suelo (recibe la perspectiva del mapa)
  const groundText = (text: string, lon: number, lat: number, sizePx: number, color: string, alpha: number, rot = 0, spacing = 0.08, weight = 800, font = 'Montserrat') => {
    ctx.save();
    ctx.translate(X(lon), Y(lat));
    ctx.scale(aniso(lat), 1);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.font = `${weight} ${px(sizePx)}px ${font}`;
    (ctx as any).letterSpacing = `${px(sizePx) * spacing}px`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = Math.min(px(6), 24);
    ctx.shadowOffsetY = px(2);
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  };

  for (const l of layers) {
    const {p, alpha, active} = layerProgress(l, o.t, o.sceneEnd);
    if (!active || alpha <= 0) continue;
    const pe = easeOut(p);
    switch (l.kind) {
      case 'fill': {
        const g = countryGeom(o.db, l.iso3, o.hi, l.admin1);
        if (!g) break;
        const polys = polygonsOf(g);
        ctx.save();
        if ((l.mode ?? 'sweep') === 'sweep') {
          const cb = geomBBox(g);
          const x0 = X(cb[0]), x1 = X(cb[2]);
          ctx.beginPath();
          ctx.rect(0, 0, x0 + (x1 - x0) * easeInOut(p) + 2, ch);
          ctx.clip();
        }
        pathPolys(polys);
        ctx.globalAlpha = alpha * (l.mode === 'fade' ? pe : 1) * (l.opacity ?? 0.55);
        ctx.fillStyle = l.color ?? PALETTE.highlight;
        ctx.fill('evenodd');
        ctx.restore();
        break;
      }
      case 'border': {
        const g = countryGeom(o.db, l.iso3, o.hi, l.admin1);
        if (!g) break;
        const polys = polygonsOf(g);
        pathPolys(polys);
        ctx.save();
        if (l.draw !== false) {
          const L = ringLen(polys);
          ctx.setLineDash([L * easeInOut(p), L + 1]);
        }
        const pulse = l.pulse ? 0.75 + 0.25 * Math.sin((o.t - l.t) * Math.PI * 1.6) : 1;
        glowStroke(l.color ?? PALETTE.border, px(l.width ?? 3), (l.glow ?? 1) * pulse, alpha);
        ctx.restore();
        break;
      }
      case 'flag': {
        const g = countryGeom(o.db, l.iso3, o.hi);
        const c = o.db.countries[l.iso3];
        const im = o.img(`flags/4x3/${l.flag ?? c?.iso2}.svg`);
        if (!g || !c || !im) break;
        const polys = polygonsOf(g);
        const [bw, bs, be, bn] = c.b;
        const lift = (l.slab ?? true) ? px(10) * pe : 0;
        ctx.save();
        ctx.globalAlpha = alpha;
        if (lift > 0) {
          // "losa" extruida: cara lateral oscura y sombra
          ctx.save();
          ctx.translate(px(4), lift + px(6));
          pathPolys(polys);
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.fill('evenodd');
          ctx.restore();
          for (let k = 0; k < 6; k++) {
            ctx.save();
            ctx.translate(0, lift * (1 - k / 6));
            pathPolys(polys);
            ctx.fillStyle = k === 0 ? '#1d1d1d' : '#2c2c2c';
            ctx.fill('evenodd');
            ctx.restore();
          }
        }
        pathPolys(polys);
        ctx.clip('evenodd');
        const x0 = X(bw), x1 = X(be), y0 = Y(bn), y1 = Y(bs);
        // bandera con relación 4:3 cubriendo la silueta completa
        const bwPx = x1 - x0, bhPx = y1 - y0;
        const s = Math.max(bwPx / 4, bhPx / 3);
        const fw = 4 * s, fh = 3 * s;
        ctx.globalAlpha = alpha * pe;
        ctx.drawImage(im, x0 + (bwPx - fw) / 2, y0 + (bhPx - fh) / 2, fw, fh);
        // sombreado sutil para integrarla con el relieve
        const grd = ctx.createLinearGradient(x0, y0, x1, y1);
        grd.addColorStop(0, 'rgba(255,255,255,0.10)');
        grd.addColorStop(1, 'rgba(0,0,0,0.25)');
        ctx.fillStyle = grd;
        ctx.fillRect(x0, y0, bwPx, bhPx);
        ctx.restore();
        pathPolys(polys);
        glowStroke('#ffffff', px(1.6), 0.5, alpha * pe);
        break;
      }
      case 'coast':
      case 'route': {
        let pts = l.coords;
        if (l.kind === 'route') {
          // densifica por círculo máximo y aplica curvatura opcional
          const dense: LonLat[] = [];
          for (let i = 1; i < pts.length; i++) for (let k = 0; k < 48; k++) dense.push(slerpLL(pts[i - 1], pts[i], k / 48));
          dense.push(pts[pts.length - 1]);
          if (l.curve) {
            const a = dense[0], b = dense[dense.length - 1];
            const nx = -(b[1] - a[1]), ny = b[0] - a[0];
            pts = dense.map((q, i) => {
              const u = i / (dense.length - 1);
              const k = Math.sin(Math.PI * u) * l.curve!;
              return [q[0] + nx * k, q[1] + ny * k] as LonLat;
            });
          } else pts = dense;
        }
        const L = plen(pts);
        const shown = L * easeInOut(p);
        ctx.save();
        polyline(pts);
        if (l.kind === 'route' && l.dashed) {
          const d = px(14);
          // trazo discontinuo que fluye; se recorta al tramo ya dibujado
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, cw, ch);
          ctx.restore();
          ctx.setLineDash([d, d * 0.8]);
          ctx.lineDashOffset = -(o.t - l.t) * px(40);
          const tmp = shown / L;
          const cut = pts.slice(0, Math.max(2, Math.ceil(pts.length * tmp)));
          polyline(cut);
        } else ctx.setLineDash([shown, L + 1]);
        const col = l.color ?? (l.kind === 'coast' ? PALETTE.highlight : PALETTE.route);
        glowStroke(col, px(l.width ?? (l.kind === 'coast' ? 6 : 4)), l.kind === 'coast' ? ((l as any).glow ?? 1.3) : 1, alpha);
        ctx.restore();
        if (l.kind === 'route') {
          // cabeza: flecha o icono
          let acc = 0, head = pts[pts.length - 1], prev = pts[0];
          for (let i = 1; i < pts.length; i++) {
            const seg = Math.hypot(X(pts[i][0]) - X(pts[i - 1][0]), Y(pts[i][1]) - Y(pts[i - 1][1]));
            if (acc + seg >= shown) {
              const f = seg ? (shown - acc) / seg : 0;
              head = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
              prev = pts[i - 1];
              break;
            }
            acc += seg;
          }
          const ang = Math.atan2(Y(head[1]) - Y(prev[1]), X(head[0]) - X(prev[0]));
          if (l.arrow !== false && p > 0.02) {
            ctx.save();
            ctx.translate(X(head[0]), Y(head[1]));
            ctx.rotate(ang);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = col;
            const a = px(16);
            ctx.beginPath();
            ctx.moveTo(a * 0.6, 0);
            ctx.lineTo(-a * 0.5, a * 0.5);
            ctx.lineTo(-a * 0.2, 0);
            ctx.lineTo(-a * 0.5, -a * 0.5);
            ctx.closePath();
            ctx.shadowColor = col;
            ctx.shadowBlur = Math.min(px(10), 24);
            ctx.fill();
            ctx.restore();
          }
          if (l.label && p > 0.3) {
            const mid = pts[Math.floor(pts.length * 0.55)];
            const nxt = pts[Math.min(pts.length - 1, Math.floor(pts.length * 0.55) + 2)];
            let rot = (Math.atan2(Y(nxt[1]) - Y(mid[1]), X(nxt[0]) - X(mid[0])) * 180) / Math.PI;
            if (rot > 90) rot -= 180;
            if (rot < -90) rot += 180;
            groundText(l.label.toUpperCase(), mid[0], mid[1], 26, '#ffffff', alpha * clamp((p - 0.3) / 0.3), rot, 0.12);
          }
        }
        break;
      }
      case 'river': {
        const rv = findRiver(o.db, l.name);
        for (const r of rv) {
          const lines: LonLat[][] = r.t === 'MultiLineString' ? r.g : [r.g];
          for (const ln of lines) {
            const L = plen(ln);
            polyline(ln);
            ctx.save();
            ctx.setLineDash([L * easeInOut(p), L + 1]);
            glowStroke(l.color ?? PALETTE.river, px(l.width ?? 3.5), 1, alpha);
            ctx.restore();
          }
        }
        break;
      }
      case 'region': {
        let polys: LonLat[][][] | null = null;
        if (l.polygon) polys = [[l.polygon]];
        else if (l.eez && o.db.eez?.[l.eez]) polys = polygonsOf(o.db.eez[l.eez].g);
        else if (l.name) {
          const r = findRegion(o.db, l.name);
          if (r) polys = polygonsOf(r.g);
        }
        if (!polys) break;
        pathPolys(polys);
        ctx.save();
        ctx.globalAlpha = alpha * pe * (l.opacity ?? 0.38);
        ctx.fillStyle = l.color ?? PALETTE.highlight;
        ctx.fill('evenodd');
        ctx.restore();
        if (l.outline !== false) {
          pathPolys(polys);
          ctx.save();
          ctx.setLineDash([px(10), px(7)]);
          glowStroke(l.color ?? PALETTE.highlight, px(2.4), 0.6, alpha * pe);
          ctx.restore();
        }
        break;
      }
      case 'marker': {
        const col = l.color ?? PALETTE.danger;
        const r0 = px(9) * easeOut(clamp(p * 1.6));
        ctx.save();
        ctx.translate(X(l.lon), Y(l.lat));
        ctx.scale(aniso(l.lat), 1);
        ctx.globalAlpha = alpha;
        if ((l.style ?? 'pulse') === 'pulse') {
          for (let k = 0; k < 2; k++) {
            const ph = ((o.t - l.t) * 0.7 + k * 0.5) % 1;
            ctx.beginPath();
            ctx.arc(0, 0, r0 + px(34) * ph, 0, Math.PI * 2);
            ctx.strokeStyle = col;
            ctx.globalAlpha = alpha * (1 - ph) * 0.7;
            ctx.lineWidth = px(2.5);
            ctx.stroke();
          }
          ctx.globalAlpha = alpha;
        }
        ctx.beginPath();
        ctx.arc(0, 0, r0, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = Math.min(px(14), 24);
        ctx.fill();
        ctx.lineWidth = px(2.5);
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.restore();
        if (l.label) groundText(l.label.toUpperCase(), l.lon, l.lat - (px(40) / ky), 34, '#ffffff', alpha * clamp((p - 0.25) / 0.4));
        break;
      }
      case 'label': {
        if (l.onMap === false) break; // se dibuja en el HUD
        const a = alpha * clamp(p * 1.5);
        groundText(l.text.toUpperCase(), l.lon, l.lat, l.size ?? 40, l.color ?? '#ffffff', a, l.rotate ?? 0, 0.14, 800);
        if (l.sub) groundText(l.sub, l.lon, l.lat - px((l.size ?? 34) * 0.95) / ky, (l.size ?? 34) * 0.48, '#e9e9e9', a, l.rotate ?? 0, 0.06, 600, 'Inter');
        break;
      }
      case 'frame': {
        const [fw, fs, fe, fn] = l.bbox;
        const x0 = X(fw), x1 = X(fe), y0 = Y(fn), y1 = Y(fs);
        const s = 0.85 + 0.15 * easeOut(p);
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(s, s);
        ctx.globalAlpha = alpha * pe;
        const w = x1 - x0, h = y1 - y0, r = Math.min(w, h) * 0.06;
        ctx.beginPath();
        (ctx as any).roundRect(-w / 2, -h / 2, w, h, r);
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.fill();
        ctx.lineWidth = px(5);
        ctx.strokeStyle = l.color ?? '#ffffff';
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = Math.min(px(12), 24);
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'heat': {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const col = l.color ?? '255,200,60';
        for (const [lo, la, wgt] of l.points) {
          const rr = px(l.radius ?? 40) * (0.6 + 0.4 * Math.sqrt(wgt)) * pe;
          const g = ctx.createRadialGradient(X(lo), Y(la), 0, X(lo), Y(la), rr);
          g.addColorStop(0, `rgba(${col},${0.55 * alpha * wgt})`);
          g.addColorStop(1, `rgba(${col},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(X(lo), Y(la), rr * aniso(la), rr, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'distance': {
        const pts: LonLat[] = [];
        for (let k = 0; k <= 64; k++) pts.push(slerpLL(l.a, l.b, k / 64));
        const L = plen(pts);
        polyline(pts);
        ctx.save();
        ctx.setLineDash([px(10), px(8)]);
        ctx.globalAlpha = alpha;
        const cut = pts.slice(0, Math.max(2, Math.ceil(pts.length * easeInOut(p))));
        polyline(cut);
        glowStroke(l.color ?? '#ffffff', px(3), 0.4, alpha);
        ctx.restore();
        void L;
        const mid = pts[32];
        const km = Math.round(haversineKm(l.a, l.b) / 10) * 10;
        groundText(l.text ?? `${km.toLocaleString('es-ES')} KM`, mid[0], mid[1], 30, PALETTE.highlight, alpha * clamp((p - 0.5) / 0.4));
        break;
      }
      case 'moveShape': {
        const {at, rot, moving} = moveShapePos(l.keys, o.t);
        const polys0 = movedPolys(o.db, l.iso3, l.admin1, at, rot);
        if (!polys0) break;
        let mn = 1e9, mx = -1e9;
        for (const poly of polys0) for (const [x] of poly[0]) { mn = Math.min(mn, x); mx = Math.max(mx, x); }
        const shifts = [0];
        if (mx > 180) shifts.push(-360);
        if (mn < -180) shifts.push(360);
        const col = l.color ?? PALETTE.route;
        const lift = px(6 + 14 * moving);
        const polys = polys0;
        // sombra proyectada barata (dos capas desplazadas, sin filtro de desenfoque)
        for (const [k, a] of [[1, 0.18], [0.6, 0.2]] as const) {
          ctx.save();
          ctx.translate(px(5) * k, lift * k);
          pathPolys(polys);
          ctx.fillStyle = `rgba(0,0,0,${a * alpha})`;
          ctx.fill('evenodd');
          ctx.restore();
        }
        pathPolys(polys);
        ctx.save();
        ctx.globalAlpha = alpha * (l.flag ? 0.85 : l.opacity ?? 0.62) * pe;
        ctx.fillStyle = col;
        ctx.fill('evenodd');
        ctx.restore();
        if (l.flag) {
          const iso2 = typeof l.flag === 'string' ? l.flag : o.db.countries[l.iso3]?.iso2;
          const im = o.img(`flags/4x3/${iso2}.svg`);
          const home = anchorOf(o.db, l.iso3, l.admin1);
          const hg = l.admin1 ? countryGeom(o.db, l.iso3, false, l.admin1) : o.db.countries[l.iso3]?.g;
          if (im && home && hg)
            for (const sh of shifts) {
              const sp = sh ? polys.map((poly) => poly.map((r) => r.map(([x, y]) => [x + sh, y] as LonLat))) : polys;
              let bx = [1e9, 1e9, -1e9, -1e9];
              for (const poly of sp) for (const [x, y] of poly[0]) bx = [Math.min(bx[0], X(x)), Math.min(bx[1], Y(y)), Math.max(bx[2], X(x)), Math.max(bx[3], Y(y))];
              bx = [Math.max(0, Math.floor(bx[0])), Math.max(0, Math.floor(bx[1])), Math.min(cw, Math.ceil(bx[2])), Math.min(ch, Math.ceil(bx[3]))];
              const decal = flagDecal(im, home, geomBBox(hg), moveQuat(home, at, rot), bx, X, Y, W, N, kx, ky, sh);
              if (!decal) continue;
              ctx.save();
              pathPolys(sp);
              ctx.clip('evenodd');
              ctx.globalAlpha = alpha * pe;
              ctx.drawImage(decal, bx[0], bx[1], bx[2] - bx[0], bx[3] - bx[1]);
              ctx.restore();
            }
        }
        pathPolys(polys);
        glowStroke('#ffffff', px(2.6), 0.9, alpha * pe);
        if (l.label) groundText(l.label.toUpperCase(), at[0], at[1], 34, '#ffffff', alpha * pe);
        break;
      }
      case 'icon': {
        const im = o.img(`icons/${l.name}.svg`);
        const s0 = easeOut(clamp(p * 1.4));
        const pop = s0 * (1 + 0.18 * Math.sin(Math.PI * clamp(p * 1.4))); // pequeño rebote
        const r = px((l.size ?? 56) / 2) * pop;
        ctx.save();
        ctx.translate(X(l.lon), Y(l.lat));
        ctx.scale(aniso(l.lat), 1);
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
        ctx.fillStyle = l.color ?? PALETTE.danger;
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = Math.min(px(10), 24);
        ctx.shadowOffsetY = px(3);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.lineWidth = px(2.5);
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        if (im) ctx.drawImage(im, -r * 0.78, -r * 0.78, r * 1.56, r * 1.56);
        ctx.restore();
        if (l.label) groundText(l.label.toUpperCase(), l.lon, l.lat - px((l.size ?? 56) * 1.15) / ky, 28, '#ffffff', alpha * clamp((p - 0.2) / 0.4));
        break;
      }
      default:
        break; // capas de HUD (stat, bars, photo, compare, timeline, chapter, source) van en pantalla
    }
  }
}

export const GROUND_KINDS = new Set(['fill', 'border', 'flag', 'route', 'coast', 'river', 'region', 'marker', 'label', 'frame', 'heat', 'distance', 'moveShape', 'icon']);
