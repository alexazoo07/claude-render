// Miniaturas de ¿Dónde NO hay KFC? (estilo de las de Starbucks): mapa desenfocado + bolas/siluetas con cara + texto enorme.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DISPLAY, BODY } from '../engine/theme';
import { BY_ID } from '../engine/world';
import { useFlags, flagUrl } from '../engine/MapLayer';
import { FaceSvg } from '../engine/Face';
import type { Mood } from '../engine/builder';
import DATA from './data.json';

const INK = '#141A2E';
const COL: Record<string, string> = Object.fromEntries((DATA.cats as { k: string; col: string }[]).map((c) => [c.k, c.col]));
const ST: Record<string, string> = Object.fromEntries((DATA.rows as { c: string; st: string }[]).map((r) => [r.c, r.st]));
const num = (v: unknown) => (typeof v === 'string' ? JSON.parse(v) : v);

const MapBg: React.FC<{ cx: number; cy: number; w: number; blur?: number; dim?: number }> = ({ cx, cy, w, blur = 10, dim = 0.35 }) => {
  const s = 1920 / w;
  return (<AbsoluteFill>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #2F8CD6 0%, #1F6DB8 45%, #123F78 100%)' }} />
    <svg width={1920} height={1080} style={{ position: 'absolute', filter: `blur(${blur}px)` }}>
      <g transform={`translate(${960 - cx * s},${540 - cy * s}) scale(${s})`}>
        {Object.values(BY_ID).map((c) => <path key={c.id} d={c.d} fill={ST[c.id] ? COL[ST[c.id]] : '#DADEE5'} stroke="#1A2340" strokeOpacity={0.4} strokeWidth={1.4 / s} />)}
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
const Shape: React.FC<{ id: string; h: number; mood: Mood; ring: string; faceAt?: [number, number]; face?: number; main?: boolean; maxW?: number }> = ({ id, h: h0, mood, ring, faceAt = [0.5, 0.5], face = 0.42, main, maxW }) => {
  const c = BY_ID[id]; const bb = num(c.bb) as number[][]; const fb = num(c.fb) as number[][];
  const box = !main && ((fb[1][0] - fb[0][0]) * (fb[1][1] - fb[0][1])) / ((bb[1][0] - bb[0][0]) * (bb[1][1] - bb[0][1])) <= 3 ? fb : bb;
  const x = box[0][0], y = box[0][1], w = box[1][0] - x, hh = box[1][1] - y; const h = maxW ? Math.min(h0, (maxW * hh) / w) : h0; const k = h / hh; const W = w * k;
  const wide = w / hh > 2.2;
  return (<div style={{ position: 'relative', width: W, height: h }}>
    <svg width={W} height={h} viewBox={`${x} ${y} ${w} ${hh}`} style={{ overflow: main ? 'hidden' : 'visible', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.5))' }}>
      <defs><clipPath id={`tc-${id}`}><path d={c.d} /></clipPath></defs>
      <path d={c.d} fill="#fff" stroke={INK} strokeWidth={22 / k} strokeLinejoin="round" />
      <path d={c.d} fill="#fff" stroke={ring} strokeWidth={12 / k} strokeLinejoin="round" />
      <g clipPath={`url(#tc-${id})`}><image href={flagUrl(id)} x={x} y={y} width={w} height={hh} preserveAspectRatio={wide ? 'none' : 'xMidYMid slice'} /></g>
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
    const col = (id: string, mood: Mood, ring: string, label: string, icon: string, main?: boolean, fa: [number, number] = [0.5, 0.5]) => (
      <div style={{ width: 600, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 34 }}>
        <Shape id={id} h={400} maxW={540} mood={mood} ring={ring} main={main} faceAt={fa} face={0.62} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: ring, color: '#fff', fontFamily: DISPLAY, fontSize: 64, padding: '8px 34px', borderRadius: 50, border: `5px solid ${INK}`, boxShadow: `0 7px 0 ${INK}` }}>
          <span style={{ fontSize: 58 }}>{icon}</span>{label}</div>
      </div>);
    return (<AbsoluteFill>
      <MapBg cx={1920} cy={760} w={3500} blur={9} dim={0.38} />
      <div style={{ position: 'absolute', top: 40, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40 }}><Txt t="SIN" size={170} color="#fff" /><Txt t="KFC" size={170} color="#FFD23F" /></div>
      <div style={{ position: 'absolute', top: 250, left: 30, right: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        {col('CN', 'wow', '#2fbf63', 'TIENE', '✓')}
        {col('RU', 'worried', '#ff9f1c', 'SE FUE', '↩', true, [0.45, 0.42])}
        {col('KP', 'sad', '#ee4646', 'NUNCA LLEGÓ', '✕')}
      </div>
      <div style={{ position: 'absolute', bottom: 34, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}><Pill t="¿EN TU PAÍS?" bg="#ee4646" size={84} /></div>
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
