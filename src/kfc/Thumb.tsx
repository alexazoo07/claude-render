// Miniaturas de ¿Dónde NO hay KFC? (estilo de las de Starbucks): mapa desenfocado + bolas/siluetas con cara + texto enorme.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DISPLAY, BODY } from '../engine/theme';
import { BY_ID, CONTINENTS } from '../engine/world';
import { useFlags, flagUrl } from '../engine/MapLayer';
import { FaceSvg } from '../engine/Face';
import type { Mood } from '../engine/builder';
import DATA from './data.json';

const INK = '#141A2E';
const COL: Record<string, string> = Object.fromEntries((DATA.cats as { k: string; col: string }[]).map((c) => [c.k, c.col]));
const ST: Record<string, string> = Object.fromEntries((DATA.rows as { c: string; st: string }[]).map((r) => [r.c, r.st]));
const num = (v: unknown) => (typeof v === 'string' ? JSON.parse(v) : v);

const MapBg: React.FC<{ cx: number; cy: number; w: number; blur?: number; dim?: number; fillOf?: (id: string) => string }> = ({ cx, cy, w, blur = 10, dim = 0.35, fillOf }) => {
  const s = 1920 / w;
  return (<AbsoluteFill>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #2F8CD6 0%, #1F6DB8 45%, #123F78 100%)' }} />
    <svg width={1920} height={1080} style={{ position: 'absolute', filter: `blur(${blur}px)` }}>
      <g transform={`translate(${960 - cx * s},${540 - cy * s}) scale(${s})`}>
        {Object.values(BY_ID).map((c) => <path key={c.id} d={c.d} fill={fillOf ? fillOf(c.id) : ST[c.id] ? COL[ST[c.id]] : '#DADEE5'} stroke="#1A2340" strokeOpacity={0.4} strokeWidth={1.4 / s} />)}
      </g>
    </svg>
    <AbsoluteFill style={{ background: `rgba(8,18,40,${dim})` }} />
  </AbsoluteFill>);
};
const Txt: React.FC<{ t: string; size: number; color: string; stroke?: number; style?: React.CSSProperties }> = ({ t, size, color, stroke = size * 0.06, style }) => (
  <div style={{ fontFamily: DISPLAY, fontSize: size, color, WebkitTextStroke: `${stroke}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.07}px 0 ${INK}`, lineHeight: 1, whiteSpace: 'nowrap', ...style }}>{t}</div>
);
const Ball: React.FC<{ id: string; size: number; mood: Mood; ring: string }> = ({ id, size, mood, ring }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', position: 'relative', border: `${size * 0.012}px solid ${ring}`, boxShadow: `0 0 0 ${size * 0.018}px ${INK}, 0 20px 40px rgba(0,0,0,0.5)` }}>
    <img src={flagUrl(id)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 34% 26%, rgba(255,255,255,0.55), rgba(255,255,255,0) 42%), radial-gradient(circle at 60% 80%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.25) 100%)' }} />
    <div style={{ position: 'absolute', left: size * 0.12, top: size * 0.16 }}><FaceSvg mood={mood} t={0.5} size={size * 0.76} /></div>
  </div>
);
const Shape: React.FC<{ id: string; h: number; mood: Mood; ring: string; faceAt?: [number, number]; face?: number; main?: boolean; maxW?: number; white?: boolean }> = ({ id, h: h0, mood, ring, faceAt = [0.5, 0.5], face = 0.42, main, maxW, white }) => {
  const c = BY_ID[id]; const bb = num(c.bb) as number[][]; const fb = num(c.fb) as number[][];
  const box = !main && ((fb[1][0] - fb[0][0]) * (fb[1][1] - fb[0][1])) / ((bb[1][0] - bb[0][0]) * (bb[1][1] - bb[0][1])) <= 3 ? fb : bb;
  const x = box[0][0], y = box[0][1], w = box[1][0] - x, hh = box[1][1] - y; const h = maxW ? Math.min(h0, (maxW * hh) / w) : h0; const k = h / hh; const W = w * k;
  const wide = w / hh > 2.2;
  return (<div style={{ position: 'relative', width: W, height: h }}>
    <svg width={W} height={h} viewBox={`${x} ${y} ${w} ${hh}`} style={{ overflow: main ? 'hidden' : 'visible', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.5))' }}>
      <defs><clipPath id={`tc-${id}`}><path d={c.d} /></clipPath></defs>
      {white ? <><path d={c.d} fill="#fff" stroke={ring} strokeWidth={20 / k} strokeLinejoin="round" /><path d={c.d} fill="#fff" stroke="#fff" strokeWidth={9 / k} strokeLinejoin="round" /></> : <>
      <path d={c.d} fill="#fff" stroke={INK} strokeWidth={22 / k} strokeLinejoin="round" />
      <path d={c.d} fill="#fff" stroke={ring} strokeWidth={12 / k} strokeLinejoin="round" /></>}
      <g clipPath={`url(#tc-${id})`}>{(() => { const A = 4 / 3; const r = wide ? { x, y, w, h: hh } : w / hh > A ? { x, y: y + hh / 2 - w / A / 2, w, h: w / A } : { x: x + w / 2 - (hh * A) / 2, y, w: hh * A, h: hh };
        return <image href={flagUrl(id)} x={r.x} y={r.y} width={r.w} height={r.h} preserveAspectRatio="none" />; })()}</g>
    </svg>
    {(() => { const fz = Math.max(h * face, Math.min(200, W * 0.4)); return <div style={{ position: 'absolute', left: W * faceAt[0] - fz / 2, top: h * faceAt[1] - fz / 2 }}><FaceSvg mood={mood} t={0.5} size={fz} /></div>; })()}
  </div>);
};
const Pill: React.FC<{ t: string; bg: string; size: number; color?: string; rot?: number }> = ({ t, bg, size, color = '#fff', rot = 0 }) => (
  <div style={{ background: bg, color, fontFamily: DISPLAY, fontSize: size, padding: `${size * 0.1}px ${size * 0.42}px`, borderRadius: size * 0.6, border: `${size * 0.07}px solid ${INK}`, boxShadow: `0 ${size * 0.09}px 0 ${INK}`, transform: `rotate(${rot}deg)`, whiteSpace: 'nowrap', lineHeight: 1.1 }}>{t}</div>
);

export const KfcThumb: React.FC<{ n: number }> = ({ n }) => {
  const ok = useFlags(['CN', 'ET', 'CU', 'NO', 'UY', 'US', 'KP', 'RU']);
  if (!ok) return null;
  if (n === 5) {
    // Copia exacta del formato "SIN McDONALD'S": título arriba, 3 siluetas con contorno blanco, pastilla bajo cada una y "¿EN TU PAÍS?" pegado abajo
    const sil = (id: string, cx: number, mood: Mood, w: number, h: number, ring: string, main?: boolean, fa: [number, number] = [0.5, 0.5]) => (
      <div style={{ position: 'absolute', left: cx, top: 615, transform: 'translate(-50%, -50%)', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.45))' }}>
        <Shape id={id} h={h} maxW={w} mood={mood} ring={ring} white main={main} faceAt={fa} face={0.5} />
      </div>);
    const pill = (cx: number, bg: string, icon: string, label: string) => (
      <div style={{ position: 'absolute', left: cx, top: 888, transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', gap: 14, background: bg, color: '#fff', fontFamily: DISPLAY, fontSize: 56, lineHeight: 1, padding: '14px 36px 14px 28px', borderRadius: 40, border: '4px solid #fff', boxShadow: '0 5px 0 rgba(10,15,35,0.55)', whiteSpace: 'nowrap', WebkitTextStroke: '1.5px ' + INK, paintOrder: 'stroke fill' }}>
        <svg width={42} height={42} viewBox="0 0 24 24" style={{ filter: `drop-shadow(0 0 1.5px ${INK})` }}>{icon === '✓' ? <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#fff" strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
          : icon === '✕' ? <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" fill="none" stroke="#fff" strokeWidth={4.2} strokeLinecap="round" />
          : <><path d="M9 5L4 10l5 5" fill="none" stroke="#fff" strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" /><path d="M4.5 10H14a6 6 0 0 1 0 12h-3" fill="none" stroke="#fff" strokeWidth={3.8} strokeLinecap="round" /></>}</svg>{label}</div>);
    return (<AbsoluteFill>
      <MapBg cx={1900} cy={640} w={2700} blur={9} dim={0.34} />
      <div style={{ position: 'absolute', top: 90, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40 }}>
        <Txt t="SIN" size={170} color="#fff" stroke={11} /><Txt t="KFC" size={170} color="#FFD23F" stroke={11} /></div>
      {sil('US', 375, 'wow', 560, 330, '#7BE38F', true, [0.5, 0.48])}
      {sil('RU', 975, 'worried', 660, 290, '#FFD23F', true, [0.42, 0.45])}
      {sil('KP', 1560, 'wow', 500, 420, '#FF8A8A', false, [0.5, 0.52])}
      {pill(336, '#2fbf63', '✓', 'TIENE')}
      {pill(984, '#F5A623', '↩', 'SE FUE')}
      {pill(1584, '#EE4646', '✕', 'NUNCA LLEGÓ')}
      <div style={{ position: 'absolute', left: 960, top: 1050, transform: 'translate(-50%, -50%)', background: '#EE4646', color: '#fff', fontFamily: DISPLAY, fontSize: 88, lineHeight: 1, padding: '18px 60px 34px', borderRadius: 46, border: '5px solid #fff', boxShadow: '0 6px 0 rgba(10,15,35,0.55)', whiteSpace: 'nowrap', WebkitTextStroke: '2px ' + INK, paintOrder: 'stroke fill' }}>¿EN TU PAÍS?</div>
    </AbsoluteFill>);
  }
  if (n === 6) {
    // Versión "SIN KFC" con China / Rusia / Corea del Norte (la que eligió Jordi), a máxima calidad
    const ORANGE = ['RU', 'CN', 'MN', 'KZ'];
    const fillOf = (id: string) => {
      if (ORANGE.includes(id)) return '#E39A2D';
      if (id === 'GL') return '#C9CED6';
      const st = ST[id];
      if (st === 'none' || st === 'gone') return '#C8433F';
      if (CONTINENTS.oceania.includes(id)) return '#E2C53A';
      if (CONTINENTS.asia.includes(id)) return st ? '#3E9E55' : '#C8433F';
      return st ? '#3E9E55' : '#C9CED6';
    };
    const sil = (id: string, cx: number, cy: number, mood: Mood, w: number, h: number, ring: string, main?: boolean, fa: [number, number] = [0.5, 0.5], face = 0.42) => (
      <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%, -50%)', filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.5))' }}>
        <Shape id={id} h={h} maxW={w} mood={mood} ring={ring} main={main} faceAt={fa} face={face} />
      </div>);
    const pill = (cx: number, bg: string, icon: string, label: string, color = '#fff') => (
      <div style={{ position: 'absolute', left: cx, top: 760, transform: 'translate(-50%, -50%)', display: 'flex', alignItems: 'center', gap: 16, background: bg, color, fontFamily: DISPLAY, fontSize: 64, lineHeight: 1.1, padding: '10px 44px', borderRadius: 60, border: `6px solid ${INK}`, boxShadow: `0 8px 0 ${INK}`, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 58 }}>{icon}</span>{label}</div>);
    return (<AbsoluteFill>
      <MapBg cx={1900} cy={720} w={3150} blur={3.5} dim={0.06} fillOf={fillOf} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.55 }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" /></svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,10,30,0.45) 100%)' }} />
      <div style={{ position: 'absolute', top: 58, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40 }}>
        <Txt t="SIN" size={170} color="#fff" /><Txt t="KFC" size={170} color="#FFD23F" /></div>
      {sil('CN', 335, 478, 'happy', 540, 420, '#2fbf63', false, [0.5, 0.5], 0.62)}
      {sil('RU', 958, 575, 'worried', 560, 400, '#ff9f1c', true, [0.45, 0.42])}
      {sil('KP', 1588, 478, 'sad', 430, 430, '#ee4646', false, [0.5, 0.52], 0.62)}
      {pill(331, '#2fbf63', '✓', 'TIENE')}
      {pill(958, '#ff9f1c', '↩', 'SE FUE')}
      {pill(1590, '#ee4646', '✕', 'NUNCA LLEGÓ')}
      <div style={{ position: 'absolute', left: 960, top: 982, transform: 'translate(-50%, -50%)' }}><Pill t="¿EN TU PAÍS?" bg="#ee4646" size={78} /></div>
    </AbsoluteFill>);
  }
  if (n === 1) return (<AbsoluteFill>
    <MapBg cx={2300} cy={850} w={2600} />
    <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,40,90,0.35) 50%, rgba(90,20,40,0.35) 50%)' }} />
    <div style={{ position: 'absolute', top: 34, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}><Txt t="¿DÓNDE NO HAY KFC?" size={136} color="#fff" /></div>
    <div style={{ position: 'absolute', left: 190, top: 260 }}><Ball id="CN" size={540} mood="wow" ring="#2fbf63" /></div>
    <div style={{ position: 'absolute', right: 190, top: 260 }}><Ball id="ET" size={540} mood="sad" ring="#ee4646" /></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center' }}><Txt t="VS" size={190} color="#FFD23F" /></div>
    <div style={{ position: 'absolute', left: 205, top: 860, width: 510, display: 'flex', justifyContent: 'center' }}><Pill t="12.600" bg="#2fbf63" size={120} /></div>
    <div style={{ position: 'absolute', right: 205, top: 860, width: 510, display: 'flex', justifyContent: 'center' }}><Pill t="CERO" bg="#ee4646" size={120} /></div>
  </AbsoluteFill>);
  if (n === 2) return (<AbsoluteFill>
    <MapBg cx={1180} cy={820} w={1300} dim={0.25} />
    <div style={{ position: 'absolute', left: 60, top: 40 }}><Pill t="¿Y TU PAÍS?" bg="#FFD23F" color={INK} size={86} rot={-6} /></div>
    <div style={{ position: 'absolute', left: 10, top: 300 }}><Shape id="CU" h={430} mood="sad" ring="#ee4646" faceAt={[0.52, 0.52]} face={0.78} /></div>
    <div style={{ position: 'absolute', right: 70, top: 190 }}><Txt t="KFC" size={400} color="#FFD23F" /></div>
    <div style={{ position: 'absolute', right: 70, top: 640, textAlign: 'right' }}><Txt t="¿DÓNDE NO" size={150} color="#fff" /><Txt t="HAY NI UNO?" size={150} color="#FF5A5A" style={{ marginTop: 16 }} /></div>
  </AbsoluteFill>);
  if (n === 3) return (<AbsoluteFill>
    <MapBg cx={1990} cy={330} w={900} dim={0.3} />
    <div style={{ position: 'absolute', left: 90, top: 250 }}><Ball id="NO" size={640} mood="love" ring="#ff8c2e" /></div>
    <div style={{ position: 'absolute', right: 80, top: 70, textAlign: 'right' }}><Txt t="KFC LLEGÓ" size={150} color="#fff" /><Txt t="EN 2026" size={230} color="#FFD23F" style={{ marginTop: 10 }} /></div>
    <div style={{ position: 'absolute', right: 80, top: 560, display: 'flex', justifyContent: 'flex-end' }}><Pill t="¡HACE NADA!" bg="#ff8c2e" color={INK} size={100} rot={-3} /></div>
    <div style={{ position: 'absolute', right: 80, top: 790 }}><Txt t="¿Y QUIÉN SIGUE SIN KFC?" size={78} color="#fff" /></div>
  </AbsoluteFill>);
  return (<AbsoluteFill>
    <MapBg cx={1270} cy={1300} w={1500} dim={0.3} />
    <div style={{ position: 'absolute', left: 130, top: 240 }}><Shape id="UY" h={640} mood="love" ring="#ff8c2e" faceAt={[0.5, 0.45]} face={0.5} /></div>
    <div style={{ position: 'absolute', right: 80, top: 90, textAlign: 'right' }}><Txt t="EL ÚLTIMO" size={170} color="#fff" /><Txt t="EN TENER KFC" size={150} color="#FFD23F" style={{ marginTop: 14 }} /></div>
    <div style={{ position: 'absolute', right: 80, top: 520, display: 'flex', justifyContent: 'flex-end' }}><Pill t="DE LATINOAMÉRICA" bg="#ee4646" size={92} rot={-3} /></div>
    <div style={{ position: 'absolute', right: 80, top: 760, fontFamily: BODY, fontWeight: 800, fontSize: 64, color: '#fff', textShadow: '0 4px 0 ' + INK }}>¡Y fue en 2025!</div>
  </AbsoluteFill>);
};
