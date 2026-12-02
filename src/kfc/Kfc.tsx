// ¿Dónde NO hay KFC? — El Mapa Curioso. Estilo del vídeo de Starbucks (país por país, cara con bandera,
// tarjeta inferior, contadores, barra de progreso, cola a la derecha, bocadillos), con 6 categorías.
import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { BODY, DISPLAY } from '../engine/theme';
import { BY_ID, geo, W as WW, H as WH, type Country } from '../engine/world';
import { camAt, toScreen, useFlags, flagUrl } from '../engine/MapLayer';
import { FaceSvg } from '../engine/Face';
import type { Cam, Mood } from '../engine/builder';
import TL from './timeline.json';
import DATA from './data.json';

const NAVY = '#16203B', INK = '#141A2E', LAND = '#DADEE5', BORDER = '#9DA6B3';
type Cat = { k: string; label: string; short: string; col: string; mood: string };
type Row = { c: string; name: string; st: string; val: number; v: string; sub: string; say: string };
const CATS = DATA.cats as Cat[];
const CAT: Record<string, Cat> = Object.fromEntries(CATS.map((c) => [c.k, c]));
const ROWS = DATA.rows as Row[];
const ROW: Record<string, Row> = Object.fromEntries(ROWS.map((r) => [r.c, r]));
type Ev = { c: string; t: number; rev: number; vt: number; vd: number; e: number; talk?: { t: number; d: number; text: string } };
const EVS = TL.countries as Ev[];
const INTRO = TL.intro as { t: number; d: number }[];
const START = EVS[0].t;
const txtOn = (hex: string) => (['#ffd23f', '#ff8c2e'].includes(hex) ? INK : '#fff');
const MOOD: Record<string, Mood> = { big: 'wow', mid: 'wow', few: 'wow', new: 'love', gone: 'worried', none: 'sad' };
const VERDICT = (r: Row) => (r.st === 'none' ? 'NO HAY' : r.st === 'gone' ? 'SE FUE' : r.st === 'new' ? 'NUEVO' : r.v);
const CHIP = (r: Row) => (r.st === 'none' ? 'NO' : r.st === 'gone' ? 'SE FUE' : r.st === 'new' ? 'NUEVO' : 'SÍ');

// Tuvalu no está en el mapa: marcador a mano
const TV: Country = (() => { const [x, y] = geo(179.2, -8.5); return { id: 'TV', name: 'Tuvalu', en: 'Tuvalu', d: '', dm: '', c: [x, y], bb: [[x - 2, y - 2], [x + 2, y + 2]], fb: [[x - 2, y - 2], [x + 2, y + 2]], area: 0 }; })();
const CO = (id: string): Country => (id === 'TV' ? TV : (BY_ID[id] as Country));
const num = (v: unknown) => (typeof v === 'string' ? JSON.parse(v) : v);
const BOX = (DATA as unknown as { box: Record<string, number[][]> }).box;
const MULTI = ['NZ', 'ID', 'PH', 'JP', 'MY', 'GR', 'DK', 'GB', 'PG'];
const geoOf = (id: string) => { const c = CO(id); const bb = MULTI.includes(id) && BOX[id] ? BOX[id] : (num(c.bb) as number[][]); return { c: num(c.c) as [number, number], bb, fb: num(c.fb) as number[][], area: +num(c.area) }; };
const flagBox = (id: string) => { const g = geoOf(id); const ar = (b: number[][]) => (b[1][0] - b[0][0]) * (b[1][1] - b[0][1]) + 1; return !MULTI.includes(id) && ar(g.fb) / ar(g.bb) <= 1.7 ? g.fb : g.bb; };
// la bandera (4:3) cubre toda la caja, como "slice", pero calculado a mano
const cover = (b: number[][]) => { const x = b[0][0], y = b[0][1], w = b[1][0] - x, h = b[1][1] - y; const A = 4 / 3;
  if (w / h > 2.2 || w / h < 0.55) return { x, y, w, h }; // muy ancho o muy alto: se estira para que se vean todas las franjas
  return w / h > A ? { x, y: y + h / 2 - w / A / 2, w, h: w / A } : { x: x + w / 2 - (h * A) / 2, y, w: h * A, h }; };
const isSmall = (id: string) => { const g = geoOf(id); return g.area < 60 || g.bb[1][0] - g.bb[0][0] < 20; };

// ---------- cámara ----------
const camFor = (id: string): { x: number; y: number; w: number } => {
  const g = geoOf(id);
  const bw = Math.max(6, g.bb[1][0] - g.bb[0][0]), bh = Math.max(6, g.bb[1][1] - g.bb[0][1]);
  let s = Math.min(1080 / bw, 600 / bh);
  if (isSmall(id)) s = 1920 / 430;
  s = Math.max(0.55, Math.min(1920 / 150, s));
  const cx = (g.bb[0][0] + g.bb[1][0]) / 2, cy = (g.bb[0][1] + g.bb[1][1]) / 2;
  return { x: cx + 90 / s, y: cy + 10 / s, w: 1920 / s };
};
const WORLD_CAM = { x: WW / 2, y: WH / 2 + 40, w: WW * 1.0 };
const CAMS: Cam[] = [
  { t: 0, ...WORLD_CAM, dur: 0 },
  ...EVS.map((e, i) => ({ t: i === 0 ? e.t - 0.5 : e.t - 0.05, ...camFor(e.c), dur: i === 0 ? 0.9 : 0.5 })),
  { t: TL.wide, ...WORLD_CAM, dur: 1.4 },
];

// ---------- piezas ----------
const Bucket: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 40 40">
    <path d="M6 10 H34 L30 36 H10 Z" fill="#fff" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    {[11, 17, 23].map((x) => <path key={x} d={`M${x} 10 H${x + 3.2} L${x + 2.6 - (x - 20) * 0.08} 36 H${x + 0.2 - (x - 20) * 0.08} Z`} fill="#E4002B" />)}
    <ellipse cx={20} cy={10} rx={14} ry={3.4} fill="#E4002B" stroke={INK} strokeWidth={2.5} />
    <circle cx={14} cy={6} r={4} fill="#E8A34A" /><circle cx={21} cy={4.5} r={4.5} fill="#D98C35" /><circle cx={27} cy={6.5} r={3.8} fill="#E8A34A" />
  </svg>
);
const Flag: React.FC<{ id: string; w: number; h: number; r?: number }> = ({ id, w, h, r = 4 }) => (
  <div style={{ width: w, height: h, borderRadius: r, overflow: 'hidden', boxShadow: '0 0 0 2px rgba(255,255,255,0.85)', flexShrink: 0 }}>
    <img src={flagUrl(id)} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
  </div>
);
const Pill: React.FC<{ text: string; bg: string; size?: number; style?: React.CSSProperties }> = ({ text, bg, size = 26, style }) => (
  <div style={{ background: bg, color: txtOn(bg), fontFamily: DISPLAY, fontSize: size, padding: `${size * 0.12}px ${size * 0.5}px`, borderRadius: size * 0.4, boxShadow: `0 ${size * 0.12}px 0 rgba(0,0,0,0.25)`, whiteSpace: 'nowrap', lineHeight: 1.1, ...style }}>{text}</div>
);
const Ball: React.FC<{ id: string; size: number; mood: Mood; t: number; seed?: number; ring?: string }> = ({ id, size, mood, t, seed = 0, ring = INK }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', position: 'relative', border: `${Math.max(3, size * 0.045)}px solid ${ring}`, boxShadow: '0 6px 14px rgba(0,0,0,0.35)', background: '#fff' }}>
    <img src={flagUrl(id)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 35% 28%, rgba(255,255,255,0.45), rgba(255,255,255,0) 45%)' }} />
    <div style={{ position: 'absolute', left: size * 0.13, top: size * 0.15 }}><FaceSvg mood={mood} t={t} seed={seed} size={size * 0.74} /></div>
  </div>
);

const pop = (t: number, t0: number, d = 0.28) => interpolate(t, [t0, t0 + d * 0.6, t0 + d], [0, 1.12, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const fade = (t: number, a: number, b: number, d = 0.25) => Math.min(interpolate(t, [a, a + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), interpolate(t, [b - d, b], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

export const Kfc: React.FC<{ audioOnly?: boolean }> = ({ audioOnly }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const flags = useFlags(ROWS.map((r) => r.c));
  if (audioOnly) return <Audio src={staticFile('kfc/mix.mp3')} />;
  const v = camAt(t, CAMS); const s = 1920 / v.w;
  const idx = EVS.findIndex((e, i) => t >= e.t && (i === EVS.length - 1 || t < EVS[i + 1].t));
  const cur = t >= START && t < TL.wide ? EVS[idx] : undefined;
  const curR = cur ? ROW[cur.c] : undefined;
  const revealed = EVS.filter((e) => e.rev <= t);
  const counts: Record<string, number> = {}; revealed.forEach((e) => (counts[ROW[e.c].st] = (counts[ROW[e.c].st] || 0) + 1));
  const hud = interpolate(t, [START - 0.5, START], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * interpolate(t, [TL.outro.t + 0.2, TL.outro.t + 0.8], [1, 0.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // relleno de cada país
  const fillOf: Record<string, string> = {};
  for (const e of EVS) {
    if (e.rev > t) break;
    const col = CAT[ROW[e.c].st].col;
    const k = interpolate(t, [e.rev, e.rev + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    fillOf[e.c] = k >= 1 ? col : col; // el color entra con el "pop" (la bandera lo tapa mientras es el país actual)
  }
  const flagOn = (id: string) => {
    const e = EVS.find((x) => x.c === id); if (!e) return 0;
    return Math.min(interpolate(t, [e.t, e.t + 0.25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), interpolate(t, [e.e - 0.05, e.e + 0.3], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  };
  const near = EVS.slice(Math.max(0, idx - 1), idx + 1).map((e) => e.c).filter((c) => c !== 'TV' && !isSmall(c));
  const sw = 1.1 / s;

  // ----- intro -----
  const introEnd = START - 0.2;
  const iT = (i: number) => INTRO[i].t;
  const balls: [string, Mood][] = [['US', 'proud'], ['CN', 'happy'], ['NO', 'wow'], ['UY', 'love'], ['CU', 'worried'], ['KP', 'cry']];

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #2F8CD6 0%, #1F6DB8 45%, #123F78 100%)', fontFamily: BODY, overflow: 'hidden' }}>
      <Audio src={staticFile('kfc/mix.mp3')} />
      {/* -------- mapa -------- */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          {near.map((id) => <clipPath key={id} id={`cp-${id}`}><path d={BY_ID[id].d} /></clipPath>)}
          <filter id="shd" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy={4 / s} stdDeviation={3 / s} floodColor="#000" floodOpacity="0.35" /></filter>
        </defs>
        <g transform={`translate(${960 - v.x * s},${540 - v.y * s}) scale(${s})`}>
          {Object.values(BY_ID).map((c) => (
            <path key={c.id} d={c.d} fill={fillOf[c.id] ?? LAND} stroke={fillOf[c.id] ? 'rgba(20,26,46,0.35)' : BORDER} strokeWidth={sw} strokeLinejoin="round" />
          ))}
          {near.map((id) => { const o = flagOn(id); if (o <= 0) return null;
            const { x, y, w, h } = cover(flagBox(id));
            return (<g key={'f' + id} opacity={o}>
              <path d={BY_ID[id].d} fill="#fff" stroke="#fff" strokeWidth={5 / s} filter="url(#shd)" />
              <g clipPath={`url(#cp-${id})`}><image href={flags ? flagUrl(id) : ''} x={x} y={y} width={w} height={h} preserveAspectRatio="none" /></g>
            </g>); })}
        </g>
      </svg>
      {/* puntos de países pequeños ya revelados */}
      {revealed.filter((e) => isSmall(e.c)).map((e) => { const [x, y] = toScreen(v, ...geoOf(e.c).c); if (x < -20 || x > 1940 || y < -20 || y > 1100) return null;
        return <div key={'d' + e.c} style={{ position: 'absolute', left: x - 7, top: y - 7, width: 14, height: 14, borderRadius: 7, background: CAT[ROW[e.c].st].col, border: '2px solid #fff' }} />; })}

      {/* -------- intro -------- */}
      {t < introEnd + 0.6 && (() => { const o = interpolate(t, [introEnd - 0.1, introEnd + 0.5], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); return (
        <AbsoluteFill style={{ opacity: o }}>
          <div style={{ position: 'absolute', top: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 46 }}>
            {balls.map(([id, m], i) => { const sc = pop(t, 0.1 + i * 0.12); const hi = (id === 'CN' && t > iT(1) && t < iT(1) + 1.6) || (id === 'NO' && t > iT(1) + 1.7 && t < iT(2));
              return <div key={id} style={{ transform: `scale(${sc * (hi ? 1.18 : 1)}) translateY(${Math.sin(t * 2.2 + i) * 5}px)` }}><Ball id={id} size={150} mood={m} t={t} seed={i} ring={hi ? '#FFD23F' : INK} /></div>; })}
          </div>
          <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: DISPLAY, transform: `scale(${pop(t, 0.3, 0.4)})` }}>
            <div style={{ fontSize: 110, color: '#fff', WebkitTextStroke: '6px ' + INK, paintOrder: 'stroke fill', textShadow: '0 8px 0 ' + INK, lineHeight: 1 }}>¿DÓNDE NO</div>
            <div style={{ fontSize: 190, color: '#FFD23F', WebkitTextStroke: '9px ' + INK, paintOrder: 'stroke fill', textShadow: '0 12px 0 ' + INK, lineHeight: 1.02 }}>HAY KFC?</div>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 22 }}><Pill text="197 PAÍSES" bg={NAVY} size={40} style={{ border: '3px solid #fff' }} /></div>
          </div>
          <div style={{ position: 'absolute', top: 820, left: 160, right: 160, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18 }}>
            {CATS.map((c, i) => { const ti = iT(2 + i); const sc = pop(t, ti); return sc > 0 ? <div key={c.k} style={{ transform: `scale(${sc})` }}><Pill text={c.label} bg={c.col} size={38} style={{ border: '3px solid ' + INK }} /></div> : null; })}
          </div>
          {t > iT(0) + 0.6 && t < iT(2) && (<div style={{ position: 'absolute', top: 820, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${pop(t, iT(0) + 0.6)})` }}>
            <Pill text={t < iT(1) ? '+30.000 KFC… y más de 50 países sin ninguno' : 'CHINA: +12.000 · NORUEGA: recién llegado'} bg={t < iT(1) ? '#EE4646' : NAVY} size={40} style={{ border: '3px solid #fff' }} /></div>)}
        </AbsoluteFill>); })()}

      {/* -------- país actual: cara, nombre, bocadillo -------- */}
      {cur && curR && (() => {
        const g = geoOf(cur.c); const small = isSmall(cur.c); const [cx, cy] = toScreen(v, ...g.c);
        const bw = (g.bb[1][0] - g.bb[0][0]) * s, bh = (g.bb[1][1] - g.bb[0][1]) * s;
        const fsz = small ? 0 : Math.max(130, Math.min(260, Math.min(bw, bh) * 0.62));
        const sc = pop(t, cur.t + 0.12, 0.35); const mood = MOOD[curR.st];
        const topY = Math.max(150, (toScreen(v, g.bb[0][0], g.bb[0][1])[1]) - 64);
        const ball = 132;
        const tk = cur.talk; const tb = tk ? fade(t, tk.t - 0.1, tk.t + tk.d + 0.35, 0.15) : 0;
        const faceX = cx, faceY = small ? cy - ball / 2 - 30 : cy;
        return (<>
          {small ? (
            <div style={{ position: 'absolute', left: cx - ball / 2, top: cy - ball - 34, transform: `scale(${sc})`, transformOrigin: '50% 100%' }}>
              <Ball id={cur.c} size={ball} mood={mood} t={t} ring={t >= cur.rev ? CAT[curR.st].col : '#fff'} />
              <div style={{ width: 4, height: 26, background: INK, margin: '0 auto' }} />
              <div style={{ width: 14, height: 14, borderRadius: 7, background: '#fff', border: '3px solid ' + INK, margin: '-4px auto 0' }} />
            </div>) : (
            <div style={{ position: 'absolute', left: cx - fsz / 2, top: cy - fsz / 2, width: fsz, height: fsz, transform: `scale(${sc})` }}><FaceSvg mood={mood} t={t} size={fsz} /></div>)}
          <div style={{ position: 'absolute', left: cx, top: small ? cy + 6 : topY, transform: `translateX(-50%) scale(${pop(t, cur.t + 0.05)})` }}>
            <Pill text={curR.name.toUpperCase()} bg={NAVY} size={34} style={{ border: '3px solid #fff' }} />
          </div>
          {tk && tb > 0 && (() => {
            const n = Math.ceil(tk.text.length * Math.min(1, (t - tk.t) / Math.max(0.6, tk.d * 0.8)));
            const bwid = Math.min(560, 120 + tk.text.length * 11);
            let bx = faceX - bwid - 40, by = faceY - 230; const left = bx > 30; if (!left) bx = faceX + 60;
            bx = Math.max(30, Math.min(1500 - bwid, bx)); by = Math.max(150, Math.min(700, by));
            return (<div style={{ position: 'absolute', left: bx, top: by, width: bwid, opacity: tb, transform: `scale(${0.85 + 0.15 * tb})`, background: '#fff', border: '5px solid ' + INK, borderRadius: 26, padding: '20px 26px', fontFamily: BODY, fontWeight: 800, fontSize: 32, color: INK, lineHeight: 1.18, boxShadow: '0 8px 0 rgba(0,0,0,0.25)', minHeight: 70 }}>
              <span>{tk.text.slice(0, n)}</span><span style={{ opacity: 0 }}>{tk.text.slice(n)}</span>
              <div style={{ position: 'absolute', bottom: -26, [left ? 'right' : 'left']: 34, width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: '26px solid ' + INK }} />
            </div>);
          })()}
        </>);
      })()}

      {/* -------- HUD -------- */}
      <AbsoluteFill style={{ opacity: hud }}>
        {/* barra superior */}
        <div style={{ position: 'absolute', left: 500, top: 20, width: 920, height: 96, background: NAVY, border: '4px solid #fff', borderRadius: 22, boxShadow: '0 6px 0 rgba(0,0,0,0.3)' }}>
          <div style={{ position: 'absolute', left: 18, top: 16 }}><Bucket s={60} /></div>
          <div style={{ position: 'absolute', left: 96, top: 12, fontFamily: DISPLAY, fontSize: 34, color: '#fff' }}>¿DÓNDE NO HAY KFC?</div>
          <div style={{ position: 'absolute', right: 26, top: 12, fontFamily: DISPLAY, fontSize: 34, color: '#FFD23F' }}>{revealed.length} / 197</div>
          <div style={{ position: 'absolute', left: 96, right: 26, top: 62, height: 16, borderRadius: 8, background: '#2C3758', overflow: 'hidden', display: 'flex' }}>
            {revealed.map((e) => <div key={e.c} style={{ width: `${100 / 197}%`, height: '100%', background: CAT[ROW[e.c].st].col }} />)}
          </div>
        </div>
        {/* cola de países */}
        {cur && (<div style={{ position: 'absolute', left: 1530, top: 150, width: 366 }}>
          {EVS.slice(idx, idx + 6).map((e, j) => { const r = ROW[e.c]; const on = j === 0; const done = on && t >= e.rev; const col = CAT[r.st].col;
            const slide = interpolate(t, [cur.t, cur.t + 0.3], [66, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
            return (<div key={e.c} style={{ height: 58, marginBottom: 8, transform: `translateY(${slide}px)`, display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px', borderRadius: 12,
              background: on ? '#fff' : NAVY, border: `3px solid ${done ? col : on ? '#FFD23F' : 'rgba(255,255,255,0.25)'}`, opacity: on ? 1 : 1 - j * 0.14, boxShadow: '0 4px 0 rgba(0,0,0,0.25)' }}>
              <Flag id={e.c} w={46} h={32} />
              <div style={{ flex: 1, fontFamily: DISPLAY, fontSize: 25, color: on ? INK : '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.name.toUpperCase()}</div>
              {done ? <div style={{ transform: `scale(${pop(t, e.rev)})` }}><Pill text={CHIP(r)} bg={col} size={20} /></div> : <div style={{ color: on ? '#9AA3B0' : 'rgba(255,255,255,0.5)', fontFamily: DISPLAY, fontSize: 22 }}>···</div>}
            </div>); })}
        </div>)}
        {/* contadores */}
        <div style={{ position: 'absolute', left: 22, bottom: 22, display: 'flex', gap: 10 }}>
          {CATS.map((c) => { const n = counts[c.k] || 0; const last = cur && ROW[cur.c].st === c.k && t >= cur.rev ? 0.6 + 0.4 * pop(t, cur.rev, 0.3) : 1;
            return (<div key={c.k} style={{ width: 92, height: 108, background: NAVY, border: `4px solid ${c.col}`, borderRadius: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 0 rgba(0,0,0,0.3)' }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 50, color: c.col, lineHeight: 1, transform: `scale(${last})` }}>{n}</div>
              <div style={{ fontFamily: DISPLAY, fontSize: 17, color: '#fff', marginTop: 6 }}>{c.short}</div>
            </div>); })}
        </div>
        {/* tarjeta inferior */}
        {cur && curR && (() => { const on = t >= cur.rev; const col = CAT[curR.st].col; const k = pop(t, cur.t, 0.3);
          return (<div style={{ position: 'absolute', left: 620, bottom: 22, width: 880, height: 108, background: NAVY, border: `4px solid ${on ? col : '#fff'}`, borderRadius: 18, display: 'flex', alignItems: 'center', padding: '0 22px', gap: 22, boxShadow: '0 6px 0 rgba(0,0,0,0.3)', transform: `scale(${0.96 + 0.04 * k})` }}>
            <Flag id={cur.c} w={96} h={64} r={6} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 44, color: '#fff', lineHeight: 1.05, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{curR.name.toUpperCase()}</div>
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 24, color: '#C9D1E0', opacity: on ? 1 : 0 }}>{curR.st === 'none' ? 'Ni un solo KFC' : curR.sub === 'locales' ? 'restaurantes KFC' : curR.sub === 'recién llegado' ? (curR.v.charAt(0) + curR.v.slice(1).toLowerCase()) : curR.sub}</div>
            </div>
            {on ? <div style={{ transform: `scale(${pop(t, cur.rev, 0.3)})` }}><Pill text={VERDICT(curR)} bg={col} size={46} /></div> : <div style={{ fontFamily: DISPLAY, fontSize: 46, color: 'rgba(255,255,255,0.4)' }}>···</div>}
          </div>); })()}
      </AbsoluteFill>

      {/* -------- final -------- */}
      {t > TL.outro.t && (() => { const k = pop(t, TL.outro.t + 0.2, 0.45); return (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', background: `rgba(10,20,45,${0.35 * Math.min(1, k)})` }}>
          <div style={{ transform: `scale(${k})`, textAlign: 'center', fontFamily: DISPLAY }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}><Bucket s={150} /></div>
            <div style={{ fontSize: 120, color: '#fff', WebkitTextStroke: '7px ' + INK, paintOrder: 'stroke fill', textShadow: '0 9px 0 ' + INK, lineHeight: 1.02 }}>¿Y EN TU CIUDAD</div>
            <div style={{ fontSize: 150, color: '#FFD23F', WebkitTextStroke: '8px ' + INK, paintOrder: 'stroke fill', textShadow: '0 10px 0 ' + INK, lineHeight: 1.05 }}>HAY KFC?</div>
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 26, transform: `scale(${pop(t, TL.outro.vt + 1.2)})` }}><Pill text="¡TE LEO EN COMENTARIOS!" bg="#EE4646" size={46} style={{ border: '4px solid #fff' }} /></div>
          </div>
        </AbsoluteFill>); })()}
    </AbsoluteFill>
  );
};
export const KFC_DUR = TL.dur;
