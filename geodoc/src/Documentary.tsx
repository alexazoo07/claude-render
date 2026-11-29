// Composición principal: lee storyboard.json y construye el documental completo fotograma a fotograma.
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import type {Layer, Scene, Storyboard} from './types';
import {buildTrack, full, pxPerKm} from './engine/camera';
import {EarthView, OverlaySlot, PatchSlot} from './engine/Earth';
import {useGeo, GeoDB} from './engine/geo';
import {drawOverlay, GROUND_KINDS, layerAnimating, movedPolys, moveShapePos} from './engine/overlay';
import {countryGeom, geomBBox, polygonsOf} from './engine/geo';
import {Hud, SubtitleBurn} from './components/Hud';
import {cloudOpacity, enterStyle, mapFx} from './components/Transitions';
import {FONTS} from './engine/palette';

const MAP_TYPES = new Set(['map', 'stat', 'compare', 'timeline', 'chapter']);
const isFullMedia = (s: Scene) => (s.type === 'footage' || s.type === 'photo') && s.media && !s.media.framed;

// ---------- imágenes (banderas, fotos) precargadas antes del primer fotograma ----------
const imgCache: Record<string, HTMLImageElement> = {};
const usePreload = (srcs: string[]) => {
  const [h] = useState(() => delayRender('preload images', {timeoutInMilliseconds: 120000}));
  useEffect(() => {
    Promise.all(
      srcs.map(
        (s) =>
          new Promise<void>((res) => {
            if (imgCache[s]) return res();
            const im = new Image();
            im.onload = () => {
              imgCache[s] = im;
              res();
            };
            im.onerror = () => res();
            im.src = staticFile(s);
          }),
      ),
    ).then(() => continueRender(h));
  }, []);
};
const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const specs = ['800 40px Montserrat', '700 40px Montserrat', '600 40px Inter', '700 40px Inter', '800 40px "Barlow Condensed"', '700 40px Archivo'];
    Promise.all(specs.map((s) => document.fonts.load(s))).then(() => document.fonts.ready).then(() => continueRender(h));
  }, []);
};

// ---------- lienzos de capas (uno por escena, LRU) ----------
type OvEntry = {canvas: HTMLCanvasElement; tex: THREE.CanvasTexture; key: string; bbox: [number, number, number, number]};
const ovCache = new Map<string, OvEntry>();
const getOv = (id: string, bbox: [number, number, number, number]) => {
  let e = ovCache.get(id);
  if (!e) {
    const aspect = (bbox[2] - bbox[0]) / (bbox[3] - bbox[1]);
    const M = 2560; // resolución del lienzo de capas: más es más lento sin mejora visible
    const cw = aspect >= 1 ? M : Math.round(M * aspect), ch = aspect >= 1 ? Math.round(M / aspect) : M;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(64, cw);
    canvas.height = Math.max(64, ch);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    // sin mipmaps: regenerarlos en cada fotograma (GL por software) era el mayor coste del render
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 1;
    e = {canvas, tex, key: '', bbox};
    ovCache.set(id, e);
    if (ovCache.size > 3) {
      const first = ovCache.keys().next().value as string;
      ovCache.get(first)!.tex.dispose();
      ovCache.delete(first);
    }
  }
  return e;
};

const layerExtent = (l: Layer, db: GeoDB): number[] | null => {
  switch (l.kind) {
    case 'fill': case 'border': { const g = countryGeom(db, l.iso3, false, l.admin1); return g ? geomBBox(g) : null; }
    case 'flag': return db.countries[l.iso3]?.b ?? null;
    case 'icon': return [l.lon - 2, l.lat - 2, l.lon + 2, l.lat + 2];
    case 'moveShape': {
      let b = [180, 90, -180, -90];
      const k = l.keys;
      for (let i = 0; i < k.length; i++)
        for (const f of i ? [0.25, 0.5, 0.75, 1] : [0]) {
          const tt = i ? k[i - 1].t + (k[i].t - k[i - 1].t) * f : k[0].t;
          const {at, rot} = moveShapePos(k, tt);
          const polys = movedPolys(db, l.iso3, l.admin1, at, rot);
          if (!polys) continue;
          for (const poly of polys) for (const [x, y] of poly[0]) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
        }
      return b[0] > b[2] ? null : b;
    }
    case 'route': case 'coast': { const xs = l.coords.map((c) => c[0]), ys = l.coords.map((c) => c[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
    case 'distance': return [Math.min(l.a[0], l.b[0]), Math.min(l.a[1], l.b[1]), Math.max(l.a[0], l.b[0]), Math.max(l.a[1], l.b[1])];
    case 'marker': case 'label': return [l.lon - 1.5, l.lat - 1, l.lon + 1.5, l.lat + 1];
    case 'frame': return l.bbox;
    case 'heat': { const xs = l.points.map((c) => c[0]), ys = l.points.map((c) => c[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }
    case 'river': { const r = (db.rivers ?? []).filter((x) => x.en === l.name || x.n === l.name); if (!r.length) return null; const pts = r.flatMap((x) => (x.t === 'MultiLineString' ? x.g.flat() : x.g)); return [Math.min(...pts.map((p: number[]) => p[0])), Math.min(...pts.map((p: number[]) => p[1])), Math.max(...pts.map((p: number[]) => p[0])), Math.max(...pts.map((p: number[]) => p[1]))]; }
    case 'region': { if (l.eez) { const e = db.eez?.[l.eez]; return e ? geomBBox(e.g as any) : null; } if (l.polygon) { const xs = l.polygon.map((c) => c[0]), ys = l.polygon.map((c) => c[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; } const r = (db.regions ?? []).find((x) => x.en === l.name || x.n === l.name); return r ? r.b : null; }
    default: return null;
  }
};

// zona que la cámara llega a ver durante la escena (para dar al lienzo la máxima resolución útil)
const viewBox = (c: {lon: number; lat: number; alt: number; pitch: number; bearing: number}) => {
  const hk = 2 * c.alt * Math.tan((17 * Math.PI) / 180) * (1.5 + 0.9 * Math.sin((c.pitch * Math.PI) / 180));
  let dlat = hk / 110.57 / 2, dlon = (hk * 1.78 * 1.25) / (111.32 * Math.max(0.2, Math.cos((c.lat * Math.PI) / 180))) / 2;
  if (Math.abs(c.bearing) > 10) dlat = dlon = Math.max(dlat, dlon);
  return [c.lon - dlon, c.lat - dlat, c.lon + dlon, c.lat + dlat];
};
const bbCache = new Map<string, [number, number, number, number] | null>();

export const sceneBBox = (s: Scene, db: GeoDB, camAt?: (t: number) => any): [number, number, number, number] | null => {
  if (s.overlayBBox) return s.overlayBBox;
  const ck = s.id + ':' + s.start + ':' + s.end;
  if (camAt && bbCache.has(ck)) return bbCache.get(ck)!;
  const ground = (s.layers ?? []).filter((l) => GROUND_KINDS.has(l.kind) && !(l.kind === 'label' && l.onMap === false));
  if (!ground.length) return null;
  let b = [180, 90, -180, -90];
  for (const l of ground) {
    const e = layerExtent(l, db);
    if (!e) continue;
    b = [Math.min(b[0], e[0]), Math.min(b[1], e[1]), Math.max(b[2], e[2]), Math.max(b[3], e[3])];
  }
  if (b[0] > b[2]) return null;
  const mx = Math.max(2, (b[2] - b[0]) * 0.15), my = Math.max(2, (b[3] - b[1]) * 0.15);
  b = [Math.max(-180, b[0] - mx), Math.max(-89, b[1] - my), Math.min(180, b[2] + mx), Math.min(89, b[3] + my)];
  if (b[2] - b[0] > 150) b = [-180, -89, 180, 89];
  if (camAt) {
    // recorta a lo que la cámara ve en algún momento de la escena (más texels por píxel en primeros planos)
    let v = [180, 90, -180, -90];
    for (let k = 0; k <= 12; k++) {
      const c = camAt(s.start + ((s.end - s.start) * k) / 12);
      if (c.alt > 3500) { v = [-180, -90, 180, 90]; break; }
      const q = viewBox(c);
      v = [Math.min(v[0], q[0]), Math.min(v[1], q[1]), Math.max(v[2], q[2]), Math.max(v[3], q[3])];
    }
    b = [Math.max(b[0], v[0]), Math.max(b[1], v[1]), Math.min(b[2], v[2]), Math.min(b[3], v[3])];
    if (b[0] >= b[2] || b[1] >= b[3]) b = [v[0], v[1], v[2], v[3]];
    bbCache.set(ck, b as [number, number, number, number]);
  }
  return b as [number, number, number, number];
};

// ---------- nubes procedurales (transición "paso mediante nubes") ----------
let cloudURL: string | null = null;
const clouds = () => {
  if (cloudURL) return cloudURL;
  const W = 640, H = 360, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  let seed = 99;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const G = 64, grid = Array.from({length: (G + 1) * (G + 1)}, rnd);
  const noise = (x: number, y: number) => {
    const xi = Math.floor(x) % G, yi = Math.floor(y) % G, xf = x - Math.floor(x), yf = y - Math.floor(y);
    const s = (v: number) => v * v * (3 - 2 * v);
    const g = (i: number, j: number) => grid[(j % G) * (G + 1) + (i % G)];
    return (g(xi, yi) * (1 - s(xf)) + g(xi + 1, yi) * s(xf)) * (1 - s(yf)) + (g(xi, yi + 1) * (1 - s(xf)) + g(xi + 1, yi + 1) * s(xf)) * s(yf);
  };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let v = 0, a = 0.5, f = 1 / 48;
      for (let o = 0; o < 5; o++) { v += a * noise(x * f, y * f); a *= 0.5; f *= 2; }
      const k = Math.max(0, Math.min(1, (v - 0.42) * 3.2));
      const i = (y * W + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 235 + 20 * v;
      img.data[i + 3] = k * 255;
    }
  ctx.putImageData(img, 0, 0);
  cloudURL = c.toDataURL();
  return cloudURL;
};

// ---------- continuidad de capas entre escenas ----------
// 1) una capa con `out` posterior al final de su escena se copia a las escenas siguientes;
// 2) una capa repetida al inicio de la escena siguiente (misma clase y mismo objeto) se considera la MISMA capa:
//    hereda su tiempo de entrada y no se apaga/enciende (sin parpadeos en los cambios de escena).
const sig = (l: Layer) => {
  const x: any = l;
  return [l.kind, x.iso3, x.name, x.text, x.label, x.lon, x.lat, x.value, x.title, x.coords ? x.coords.length + ':' + x.coords[0] : '', x.polygon ? x.polygon.length : ''].join('|');
};
const normalizeScenes = (scenes: Scene[]): Scene[] => {
  const out = scenes.map((s) => ({
    ...s,
    layers: (s.layers ?? []).map((l: any) => {
      const c = {...l};
      if (c.kind === 'moveShape') {
        if (c.t === undefined) c.t = c.keys[0].t - 0.4; // aparece un poco antes de empezar a moverse
        if (c.dur === undefined) c.dur = 0.4;
      }
      return c;
    }),
  }));
  for (let i = 0; i < out.length; i++) {
    for (const l of out[i].layers!) {
      if (l.out === undefined || l.out <= out[i].end + 0.01) continue;
      for (let j = i + 1; j < out.length && out[j].start < l.out; j++) {
        if (out[j].media && !out[j].media!.framed) continue; // las escenas de vídeo a pantalla completa no heredan capas del mapa
        if (!out[j].layers!.some((m) => sig(m) === sig(l))) out[j].layers!.unshift({...l}); // debajo de las capas propias
      }
    }
  }
  for (let i = 1; i < out.length; i++) {
    const prev = out[i - 1], cur = out[i];
    for (const l of cur.layers!) {
      if (Math.abs(l.t - cur.start) > 0.06) continue;
      const m = prev.layers!.find((x) => sig(x) === sig(l) && x.t <= prev.end);
      if (!m) continue;
      l.t = m.t;
      l.dur = m.dur;
      // la anterior no se desvanece al final de su escena: sigue viva en la nueva
      if (m.out === undefined || m.out < cur.end) m.out = Math.max(cur.end, l.out ?? cur.end);
      if (l.out === undefined) l.out = cur.end;
    }
  }
  return out;
};

// caché a nivel de módulo: Remotion puede entregar un objeto de props nuevo en cada fotograma, y recalcular la
// pista de cámara (decenas de miles de muestras) y normalizar 100 escenas costaba ~10 s por fotograma.
const prepCache = new Map<string, {sb: Storyboard; camAt: ReturnType<typeof buildTrack>}>();
const prepare = (sb0: Storyboard, fps: number) => {
  const key = fps + '|' + JSON.stringify(sb0);
  let e = prepCache.get(key);
  if (!e) {
    const sb = {...sb0, scenes: normalizeScenes(sb0.scenes)};
    e = {sb, camAt: buildTrack(sb.scenes, fps)};
    prepCache.clear();
    prepCache.set(key, e);
  }
  return e;
};

export const Documentary: React.FC<{storyboard: Storyboard}> = ({storyboard: sb0}) => {
  const {fps: fps0} = useVideoConfig();
  const {sb, camAt} = prepare(sb0, fps0);
  const frame = useCurrentFrame();
  const {fps, width: w, height: h} = useVideoConfig();
  const t = frame / fps;
  const scenes = sb.scenes;
  const needs = useMemo(() => {
    const L = scenes.flatMap((s) => s.layers ?? []);
    return {
      hi: scenes.some((s) => s.camera && s.camera.to.alt < 1800),
      rivers: L.some((l) => l.kind === 'river'),
      regions: L.some((l) => l.kind === 'region' && !l.polygon && !l.eez),
      admin1: [...new Set(L.filter((l: any) => l.admin1).map((l: any) => l.iso3 as string))],
      eez: [...new Set(L.filter((l: any) => l.kind === 'region' && l.eez).map((l: any) => l.eez as string))],
    };
  }, [scenes]);
  const db = useGeo(needs);
  useFonts();
  // banderas cuyo iso2 sale de la base de datos: se precargan cuando db está lista
  const [flagH] = useState(() => delayRender('flags'));
  const [imgTick, setImgTick] = useState(0);
  useEffect(() => {
    if (!db) return;
    const L = scenes.flatMap((sc) => sc.layers ?? []) as any[];
    const srcs = [
      ...L.filter((l) => l.kind === 'flag' || (l.kind === 'moveShape' && l.flag)).map((l) => `flags/4x3/${typeof l.flag === 'string' ? l.flag : db.countries[l.iso3]?.iso2}.svg`),
      ...L.filter((l) => l.kind === 'icon').map((l) => `icons/${l.name}.svg`),
      ...(L.some((l) => l.kind === 'mercator') ? ['tex/earth_8k.jpg'] : []),
    ];
    Promise.all(
      srcs.map((s) => new Promise<void>((res) => {
        if (imgCache[s]) return res();
        const im = new Image();
        im.onload = () => { imgCache[s] = im; res(); };
        im.onerror = () => res();
        im.src = staticFile(s);
      })),
    ).then(() => {
      setImgTick((x) => x + 1); // fuerza redibujar los lienzos con las banderas ya cargadas
      continueRender(flagH);
    });
  }, [db]);

  const cam = camAt(t);

  const idx = scenes.findIndex((s) => t >= s.start && t < s.end);
  const cur = scenes[idx === -1 ? scenes.length - 1 : idx];
  // escena de mapa vigente (la última de mapa que ha empezado)
  let mapIdx = -1;
  for (let i = 0; i < scenes.length; i++) if (scenes[i].start <= t && (MAP_TYPES.has(scenes[i].type) || (scenes[i].media?.framed ?? false))) mapIdx = i;
  const mapScene = mapIdx >= 0 ? scenes[mapIdx] : null;
  let prevMap: Scene | null = null;
  for (let i = mapIdx - 1; i >= 0; i--) if (MAP_TYPES.has(scenes[i].type) || scenes[i].media?.framed) { prevMap = scenes[i]; break; }

  // ---------- parches de alta resolución ----------
  const patches = Object.fromEntries((sb.patches ?? []).map((p) => [p.id, p]));
  const patchOf = (s: Scene | null): PatchSlot => (s?.patch && patches[s.patch] ? {src: `patches/${s.patch}.jpg`, bbox: patches[s.patch].bbox, opacity: 1} : null);
  // usa el parche de la escena activa (o de la siguiente si la cámara ya se dirige allí)
  const nextMap = scenes.slice(Math.max(0, mapIdx + 1)).find((s) => MAP_TYPES.has(s.type));
  let pA = patchOf(mapScene);
  let pB = prevMap && prevMap.patch !== mapScene?.patch ? patchOf(prevMap) : null;
  if (pB && mapScene) pB.opacity = Math.max(0, 1 - (t - mapScene.start) / 1.2);
  if (!pA && nextMap?.patch && nextMap.start - t < 1.5) pA = patchOf(nextMap);

  // ---------- capas sobre el terreno ----------
  const C = full(cam);
  const drawFor = (s: Scene | null, alpha: number): OverlaySlot => {
    if (!s || !db || alpha <= 0) return null;
    const bbox = sceneBBox(s, db, camAt);
    if (!bbox) return null;
    const e = getOv(s.id + ':' + bbox.join(','), bbox);
    const ky = e.canvas.height / (bbox[3] - bbox[1]);
    const texPerPx = ky / 110.57 / pxPerKm(C, h);
    const L = (s.layers ?? []).filter((l) => GROUND_KINDS.has(l.kind));
    const anim = L.some((l) => layerAnimating(l, t, s.end));
    const key = `${imgTick}|${anim ? frame : 'static'}|${Math.round(Math.log(texPerPx) / Math.log(1.04))}|${L.filter((l) => t >= l.t && t <= (l.out ?? s.end)).length}`;
    if (key !== e.key) {
      drawOverlay({ctx: e.canvas.getContext('2d')!, cw: e.canvas.width, ch: e.canvas.height, bbox, t, sceneEnd: s.end, db, texPerPx: Math.max(0.05, texPerPx), hi: needs.hi && C.alt < 2500, img: (src) => imgCache[src] ?? null}, L);
      e.tex.needsUpdate = true;
      e.key = key;
    }
    return {tex: e.tex, bbox, alpha};
  };
  const ovA = drawFor(mapScene, 1);
  const ovB = prevMap && mapScene ? drawFor({...prevMap, end: Math.min(prevMap.end, mapScene.start + 0.35)}, Math.max(0, 1 - (t - mapScene.start) / 0.35)) : null;

  // ---------- vídeo/foto a pantalla completa ----------
  const media = scenes.filter((s) => isFullMedia(s) && t >= s.start - 0.001 && t < s.end + (s.transitionOut?.dur ?? 0.4));
  const coveredFull = media.some((s) => t >= s.start + (s.transitionIn?.dur ?? 0.4) && t < s.end);

  // efectos de mapa en el cruce entre escenas de mapa
  const tin = mapScene?.transitionIn;
  const uIn = mapScene ? (t - mapScene.start) / (tin?.dur ?? 0.5) : 1;
  const fx: React.CSSProperties = tin && uIn >= 0 && uIn <= 1 ? mapFx(tin, uIn) : {};
  // desenfoque de movimiento proporcional a la velocidad aparente de la cámara (vuelos rápidos fluidos)
  const spd = (camAt as any).speed ? (camAt as any).speed(t) : 0;
  const mb = Math.max(0, Math.min(fx.filter ? 1.5 : 4, (spd - 0.9) * 1.6)); // blur total acotado (ver Transitions.ts)
  if (mb > 0.15) fx.filter = `${fx.filter ?? ''} blur(${mb.toFixed(2)}px)`.trim();

  const sub = sb.meta.burnSubtitles && (sb as any).subtitleCues ? <SubtitleBurn cues={(sb as any).subtitleCues} t={t} /> : null;

  return (
    <AbsoluteFill style={{background: '#02060c', fontFamily: FONTS.body}}>
      {!coveredFull ? (
        <AbsoluteFill style={{...fx}}>
          <EarthView cam={C} patchA={pA} patchB={pB} ovA={ovA} ovB={ovB} />
          {/* profundidad de campo selectiva en vistas inclinadas: desenfoca la franja del horizonte */}
          {C.pitch > 28 ? (
            <AbsoluteFill style={{backdropFilter: `blur(${Math.min(5, (C.pitch - 28) / 6)}px)`, WebkitMaskImage: 'linear-gradient(to bottom, black 0%, transparent 32%)', maskImage: 'linear-gradient(to bottom, black 0%, transparent 32%)'}} />
          ) : null}
        </AbsoluteFill>
      ) : null}
      {/* HUD de la escena de mapa */}
      {mapScene && !coveredFull ? <Hud layers={(mapScene.layers ?? []).filter((l) => !GROUND_KINDS.has(l.kind) || (l.kind === 'label' && l.onMap === false))} t={t} sceneEnd={mapScene.end} cam={C} w={w} h={h} db={db} img={(src) => imgCache[src] ?? null} /> : null}
      {/* clips reales */}
      {media.map((s) => {
        const dIn = s.transitionIn?.dur ?? 0.4, dOut = s.transitionOut?.dur ?? 0.4;
        const uI = (t - s.start) / dIn;
        const uO = (s.end + dOut - t) / dOut;
        const st = t < s.start + dIn ? enterStyle(s.transitionIn, uI) : t > s.end ? enterStyle(s.transitionOut ?? {type: 'dissolve'}, uO) : {};
        const m = s.media!;
        const local = t - s.start;
        const kb = m.kenBurns ?? {};
        const z = (kb.from ?? 1.0) + ((kb.to ?? 1.06) - (kb.from ?? 1.0)) * Math.min(1, local / Math.max(1, s.end - s.start));
        return (
          <AbsoluteFill key={s.id} style={{...st, overflow: 'hidden'}}>
            <AbsoluteFill style={{transform: `scale(${z}) translate(${(kb.x ?? 0) * local}px, ${(kb.y ?? 0) * local}px)`, filter: 'contrast(1.06) saturate(1.06) brightness(0.98)'}}>
              {m.type === 'video' ? (
                <Sequence from={Math.round((s.start - 0.01) * fps)} layout="none">
                  <OffthreadVideo src={staticFile(m.src)} muted startFrom={Math.round((m.trimStart ?? 0) * fps)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                </Sequence>
              ) : (
                <Img src={staticFile(m.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              )}
            </AbsoluteFill>
            <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
            {m.caption ? (
              <div style={{position: 'absolute', left: 60, bottom: 56, fontFamily: FONTS.heavy, fontWeight: 800, fontSize: 30, letterSpacing: '0.1em', color: '#fff', textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>
                <span style={{display: 'inline-block', width: 12, height: 12, borderRadius: 99, background: '#ff3b30', marginRight: 14, verticalAlign: 'middle'}} />
                {m.caption.toUpperCase()}
              </div>
            ) : null}
            <Hud layers={(s.layers ?? []).filter((l) => !GROUND_KINDS.has(l.kind))} t={t} sceneEnd={s.end} cam={C} w={w} h={h} db={db} img={(src) => imgCache[src] ?? null} />
          </AbsoluteFill>
        );
      })}
      {/* nubes */}
      {(() => {
        const s = scenes.find((x) => x.transitionIn?.type === 'clouds' && t >= x.start && t <= x.start + (x.transitionIn.dur ?? 0.8));
        if (!s) return null;
        const u = (t - s.start) / (s.transitionIn!.dur ?? 0.8);
        return (
          <AbsoluteFill style={{opacity: cloudOpacity(s.transitionIn, u), backgroundImage: `url(${clouds()})`, backgroundSize: 'cover', transform: `scale(${1.6 - 0.4 * u}) translateX(${(u - 0.5) * 10}%)`, filter: 'blur(2px)'}} />
        );
      })()}
      {/* viñeta muy sutil */}
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(0,0,0,0.28) 100%)'}} />
      {sub}
      {sb.meta.mix ? (
        <Audio src={staticFile(sb.meta.mix)} />
      ) : (
        <>
          <Audio src={staticFile(sb.meta.narration)} />
          {scenes.flatMap((s) => s.sfx ?? []).map((x, i) => (
            <Sequence key={i} from={Math.max(0, Math.round(x.t * fps))} layout="none">
              <Audio src={staticFile(`sfx/${x.name}.wav`)} volume={x.gain ?? 0.5} />
            </Sequence>
          ))}
        </>
      )}
      {void cur}
    </AbsoluteFill>
  );
};
