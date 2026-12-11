// Nation Games: 16 countries must survive ONE NIGHT in a HAUNTED HOTEL
// todo lo que pasa sale del timeline.json que genera el director (hotel/dir_hotel.py)
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, Easing} from 'remotion';
import {loadFont} from '@remotion/fonts';
import TL from './timeline.json';
import {Ball3, Mood3} from './Ball3';

loadFont({family: 'Lilita One', url: staticFile('fonts/lilita.woff2')}).catch(() => {});
const D: any = TL;
export const HOTEL_FRAMES: number = D.frames;
const W = 1920, H = 1080, FPS = 60;
const FONT = '"Lilita One", sans-serif';
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v: number) => Easing.inOut(Easing.cubic)(clamp(v));
const eout = (v: number) => Easing.out(Easing.cubic)(clamp(v));
const ein = (v: number) => Easing.in(Easing.cubic)(clamp(v));
const pop = (v: number) => Easing.out(Easing.back(2.2))(clamp(v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const hash = (n: number) => {const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};
const cid = (c: string) => c.charCodeAt(0) * 31 + c.charCodeAt(1);
const HB = (p: string) => staticFile('hotel/' + p);
const sceneAt = (t: number) => {let r = D.scenes[0]; for (const s of D.scenes) if (t >= s.t0) r = s; return r;};
const inside = (iv: number[][], t: number) => iv.some((v) => t >= v[0] && t < v[1]);

// ------------------------------------------------------------------ camara
const camAt = (t: number) => {
  const K = D.cam; let i = 0;
  while (i < K.length - 1 && K[i + 1][0] <= t) i++;
  const a = K[i], b = K[Math.min(i + 1, K.length - 1)];
  const u = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0])) : 0;
  const e = (b[4] === 'cut') ? 1 : ease(u);
  let x = lerp(a[1], b[1], e), y = lerp(a[2], b[2], e), z = lerp(a[3], b[3], e);
  // respiracion de camara + temblores
  x += Math.sin(t * 0.37) * 6; y += Math.sin(t * 0.29 + 1) * 4;
  for (const s of D.shake) {
    if (t >= s[0] && t < s[0] + s[1]) {const k = 1 - (t - s[0]) / s[1]; x += Math.sin(t * 71) * s[2] * k; y += Math.cos(t * 63) * s[2] * k;}
  }
  // la camara nunca ensena fuera del fondo
  const sw = sceneAt(t).w; z = Math.max(1, z);
  x = clamp(x, W / 2 / z, sw - W / 2 / z); y = clamp(y, H / 2 / z, H - H / 2 / z);
  return {x, y, z};
};

// ------------------------------------------------------------------ bolas
type BS = {x: number; y: number; r: number; sq: number; rot: number; vis: boolean; moving: boolean};
const ballAt = (c: string, t: number): BS => {
  const b = D.balls[c]; const P = b.p;
  const vis = inside(b.vis, t);
  let i = 0; while (i < P.length - 1 && P[i + 1][0] <= t) i++;
  const a = P[i];
  if (i >= P.length - 1 || t < a[0]) return {x: a[1], y: a[2], r: a[3], sq: 1 + Math.sin(t * 2.4 + cid(c)) * 0.018, rot: 0, vis, moving: false};
  const n = P[i + 1]; const mode = n[4] || 'walk';
  const dur = n[0] - a[0]; const u = clamp((t - a[0]) / dur);
  // si la bola esta quieta entre dos claves no hay movimiento
  const dist = Math.hypot(n[1] - a[1], n[2] - a[2]);
  if (dist < 1) return {x: a[1], y: a[2], r: lerp(a[3], n[3], u), sq: 1 + Math.sin(t * 2.4 + cid(c)) * 0.018, rot: 0, vis, moving: false};
  const seed = cid(c);
  if (mode === 'jump') {
    const e = ease(u); const h = Math.sin(Math.PI * u) * (80 + dist * 0.25);
    return {x: lerp(a[1], n[1], e), y: lerp(a[2], n[2], e) - h, r: lerp(a[3], n[3], u), sq: 1 - Math.sin(Math.PI * u) * 0.08, rot: (n[1] - a[1]) * 0.02 * Math.sin(Math.PI * u), vis, moving: true};
  }
  if (mode === 'slide' || mode === 'pull' || mode === 'float') {
    const e = mode === 'pull' ? ein(u) : ease(u);
    const bob = mode === 'float' ? Math.sin(t * 5 + seed) * 8 : 0;
    return {x: lerp(a[1], n[1], e), y: lerp(a[2], n[2], e) + bob, r: lerp(a[3], n[3], e), sq: 1, rot: mode === 'pull' ? Math.sin(t * 30) * 6 : 0, vis, moving: true};
  }
  // walk / run / sneak: saltitos con zancada propia de cada pais
  const stride = (mode === 'run' ? 120 : mode === 'sneak' ? 46 : 78) * (0.85 + hash(seed) * 0.35) * (a[3] / 70);
  const steps = Math.max(1, Math.round(dist / stride));
  const ph = u * steps;
  const hopH = (mode === 'run' ? 34 : mode === 'sneak' ? 7 : 20) * (0.8 + hash(seed + 3) * 0.5) * (a[3] / 70);
  const hop = Math.abs(Math.sin(Math.PI * ph)) * hopH;
  const land = 1 - Math.abs(Math.sin(Math.PI * ph));
  const dir = Math.sign(n[1] - a[1]) || 1;
  return {x: lerp(a[1], n[1], u), y: lerp(a[2], n[2], u) - hop, r: lerp(a[3], n[3], u),
    sq: 1 - land * 0.07 + (1 - land) * 0.03, rot: dir * (mode === 'run' ? 9 : 4) + Math.sin(Math.PI * ph) * dir * 3, vis, moving: true};
};
const moodAt = (c: string, t: number): Mood3 => {let m = 'neutral'; for (const v of D.balls[c].m) {if (v[0] <= t) m = v[1]; else break;} return m as Mood3;};
const lineAt = (t: number) => D.lines.find((l: any) => t >= l.t0 && t < l.t1);
const talkOf = (c: string, t: number) => {
  const l = D.lines.find((q: any) => q.who === c && t >= q.t0 && t < q.t1);
  if (!l) return 0;
  const env: string = l.env || '';
  const k = Math.floor((t - l.t0) * 30);
  if (env.length && k < env.length) return (env.charCodeAt(k) - 48) / 9;
  return 0.35 + 0.65 * Math.abs(Math.sin((t - l.t0) * 11));
};
const outT = (c: string) => {const o = D.outs.find((x: any) => x[0] === c); return o ? o[1] : 1e9;};

// ------------------------------------------------------------------ fantasmas
const Ghost: React.FC<{x: number; y: number; s: number; t: number; op?: number; seed?: number; boo?: number; arms?: number; hat?: boolean; talk?: number; tint?: string; flip?: boolean}> =
  ({x, y, s, t, op = 0.92, seed = 0, boo = 0, arms = 0, hat, talk = 0, tint = '#f4f1ff', flip}) => {
  const w = Math.sin(t * 6 + seed);
  let tail = 'M-60 0 ';
  for (let k = 0; k <= 6; k++) {const xx = -60 + k * 20; tail += `Q${xx + 10} ${70 + Math.sin(t * 7 + k + seed) * 10 + (k % 2 ? 14 : -4)} ${xx + 20} ${60 + Math.sin(t * 7 + k + 1 + seed) * 6} `;}
  const mo = Math.max(boo, talk);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 2.2 + seed) * 10}) scale(${s * (flip ? -1 : 1)} ${s}) rotate(${w * 3})`} opacity={op}>
      <ellipse cx={0} cy={150} rx={56} ry={12} fill="#000" opacity={0.18} />
      {arms > 0 && [-1, 1].map((k) => <path key={k} d={`M${k * 48} -6 Q${k * (80 + arms * 30)} ${-20 - arms * 30} ${k * (95 + arms * 45)} ${-40 - arms * 40 + Math.sin(t * 9 + k) * 6}`} stroke="#111" strokeWidth={22} fill="none" strokeLinecap="round" />)}
      {arms > 0 && [-1, 1].map((k) => <path key={'a' + k} d={`M${k * 48} -6 Q${k * (80 + arms * 30)} ${-20 - arms * 30} ${k * (95 + arms * 45)} ${-40 - arms * 40 + Math.sin(t * 9 + k) * 6}`} stroke={tint} strokeWidth={14} fill="none" strokeLinecap="round" />)}
      <path d={`M-60 0 C-60 -95 60 -95 60 0 L60 60 ${tail.replace('M-60 0 ', '').split(' ').length ? '' : ''}`} fill="none" />
      <path d={`M-62 -10 C-66 -110 66 -110 62 -10 L60 62 Q50 ${78 + w * 6} 40 60 Q30 ${80 - w * 6} 20 60 Q10 ${78 + w * 6} 0 60 Q-10 ${80 - w * 6} -20 60 Q-30 ${78 + w * 6} -40 60 Q-50 ${80 - w * 6} -60 62 Z`}
        fill={tint} stroke="#111" strokeWidth={6} strokeLinejoin="round" />
      <path d="M30 -80 C55 -70 60 -30 58 10 L48 40 C50 0 46 -50 30 -80 Z" fill="#000" opacity={0.08} />
      <ellipse cx={-22} cy={-34} rx={13} ry={mo > 0.5 ? 22 : 17} fill="#111" />
      <ellipse cx={22} cy={-34} rx={13} ry={mo > 0.5 ? 22 : 17} fill="#111" />
      <circle cx={-26} cy={-40} r={4} fill="#fff" /><circle cx={18} cy={-40} r={4} fill="#fff" />
      <ellipse cx={0} cy={6} rx={10 + mo * 10} ry={5 + mo * 22} fill="#111" />
      {hat && <g>
        <rect x={-38} y={-150} width={76} height={62} rx={5} fill="#1b1b24" stroke="#111" strokeWidth={6} />
        <rect x={-38} y={-108} width={76} height={12} fill="#7a1f2b" />
        <ellipse cx={0} cy={-90} rx={62} ry={11} fill="#1b1b24" stroke="#111" strokeWidth={6} />
        <path d="M-26 28 L-6 38 L-26 48 Z M26 28 L6 38 L26 48 Z" fill="#7a1f2b" stroke="#111" strokeWidth={4} strokeLinejoin="round" />
        <circle cx={0} cy={38} r={7} fill="#7a1f2b" stroke="#111" strokeWidth={4} />
        <circle cx={22} cy={-34} r={20} fill="none" stroke="#e0b030" strokeWidth={4} />
        <path d="M42 -30 Q50 0 44 30" stroke="#e0b030" strokeWidth={2.5} fill="none" />
      </g>}
    </g>
  );
};
// vela del conserje
const Candle: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-58} r={70} fill="url(#glow)" opacity={0.55 + Math.sin(t * 13) * 0.08} />
    <rect x={-12} y={-40} width={24} height={60} rx={4} fill="#f3e6c4" stroke="#111" strokeWidth={4} />
    <path d={`M0 -42 Q${-10 + Math.sin(t * 15) * 3} -60 ${Math.sin(t * 11) * 4} -${80 + Math.sin(t * 17) * 6} Q10 -60 0 -42 Z`} fill="#ffb627" stroke="#c4590e" strokeWidth={3} />
    <ellipse cx={0} cy={22} rx={30} ry={8} fill="#c9a227" stroke="#111" strokeWidth={4} />
  </g>
);
const Concierge: React.FC<{t: number}> = ({t}) => {
  const c = D.host; if (!c) return null;
  const st = c.find((v: any) => t >= v[0] && t < v[1]); if (!st) return null;
  const k = clamp((t - st[0]) / 0.6) * clamp((st[1] - t) / 0.6);
  const l = D.lines.find((q: any) => q.who === 'HOST' && t >= q.t0 && t < q.t1);
  const tk = l ? 0.4 + 0.6 * Math.abs(Math.sin((t - l.t0) * 10)) : 0;
  return <g opacity={k}><Ghost x={st[2]} y={st[3]} s={st[4]} t={t} seed={3} hat talk={tk} op={0.95 * k} flip={st[5] < 0} />
    <Candle x={st[2] + (st[5] < 0 ? -110 : 110) * st[4]} y={st[3] + 40 * st[4]} s={st[4] * 0.9} t={t} /></g>;
};

// manos fantasma que salen del suelo
const Hands: React.FC<{x: number; y: number; u: number; s: number; t: number}> = ({x, y, u, s, t}) => {
  const up = eout(clamp(u / 0.35)) - ein(clamp((u - 0.55) / 0.45));
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={110} ry={26} fill="#2a0a3a" opacity={0.85 * clamp(u * 4) * clamp((1.2 - u) * 3)} />
    <ellipse cx={0} cy={6} rx={84} ry={17} fill="#7b2cbf" opacity={0.5 * clamp(u * 4) * clamp((1.2 - u) * 3)} />
    {[-1, 1].map((k) => <g key={k} transform={`translate(${k * 52} ${10 - up * 120}) rotate(${k * -12 + Math.sin(t * 14 + k) * 5})`}>
      <path d="M-16 120 L-16 10 Q-16 -4 -10 -18 L-14 -46 Q-12 -54 -6 -46 L-2 -26 L0 -58 Q4 -64 8 -56 L8 -26 L14 -52 Q20 -58 22 -48 L18 -20 L26 -38 Q32 -42 32 -32 L22 0 Q18 8 16 14 L16 120 Z"
        fill="#c9b8ff" stroke="#111" strokeWidth={5} strokeLinejoin="round" />
    </g>)}
  </g>;
};

// ------------------------------------------------------------------ props de cada sala
const DOORW = 190, DOORH = 330;
const Door: React.FC<{d: any; t: number}> = ({d, t}) => {
  const o = d.open ? clamp((t - d.open) / 0.7) : 0;
  const sl = d.slam ? clamp((t - d.slam) / 0.25) : 0;
  const ang = d.slam && t >= d.slam ? (1 - sl) * eout(o) : eout(o);
  const x = d.x - DOORW / 2, y = d.y - DOORH;
  const inner = () => {
    if (d.kind === 'safe') return <g><rect x={x} y={y} width={DOORW} height={DOORH} fill="#f6c177" /><rect x={x} y={y + 230} width={DOORW} height={100} fill="#b5651d" />
      <circle cx={x + 150} cy={y + 70} r={26} fill="#fff3b0" stroke="#111" strokeWidth={4} /><rect x={x + 144} y={y + 96} width={12} height={60} fill="#6d4c41" />
      <rect x={x + 14} y={y + 200} width={120} height={70} rx={10} fill="#e9e3ff" stroke="#111" strokeWidth={4} /><rect x={x + 14} y={y + 225} width={120} height={45} rx={8} fill="#7b2cbf" stroke="#111" strokeWidth={4} /><rect x={x + 22} y={y + 205} width={40} height={18} rx={7} fill="#fff" stroke="#111" strokeWidth={3} /></g>;
    if (d.kind === 'granny') return <g><rect x={x} y={y} width={DOORW} height={DOORH} fill="#1a0f22" /><Ghost x={d.x} y={y + 170} s={0.95} t={t} seed={7} boo={clamp((t - d.open - 0.6) / 0.3)} arms={clamp((t - d.open - 0.6) / 0.4)} tint="#e8ffe4" />
      <path d={`M${d.x - 52} ${y + 96} Q${d.x} ${y + 40} ${d.x + 52} ${y + 96} Q${d.x + 40} ${y + 70} ${d.x} ${y + 72} Q${d.x - 40} ${y + 70} ${d.x - 52} ${y + 96} Z`} fill="#dcdcdc" stroke="#111" strokeWidth={4} />
      <circle cx={d.x} cy={y + 62} r={20} fill="#dcdcdc" stroke="#111" strokeWidth={4} /></g>;
    if (d.kind === 'curtain') return <g><rect x={x} y={y} width={DOORW} height={DOORH} fill="#16213e" /><rect x={x + 30} y={y + 40} width={130} height={110} fill="#4ea8de" stroke="#111" strokeWidth={4} />
      <path d={`M${x + 30} ${y + 34} Q${x + 70 + Math.sin(t * 6) * 20} ${y + 150} ${x + 60 + Math.sin(t * 5) * 25} ${y + 240} L${x + 30} ${y + 240} Z`} fill="#e9e3ff" stroke="#111" strokeWidth={4} opacity={0.95} />
      {t > d.open + 1.6 && <Ghost x={d.x + 20} y={y + 150} s={0.8} t={t} seed={9} boo={1} arms={clamp((t - d.open - 1.6) / 0.4)} />}</g>;
    if (d.kind === 'wall') {const g = clamp((t - d.open - 0.8) / 0.6); return <g><rect x={x} y={y} width={DOORW} height={DOORH} fill="#8d6e63" stroke="#111" strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6].map((r) => <path key={r} d={`M${x} ${y + r * 48 + 24} L${x + DOORW} ${y + r * 48 + 24}`} stroke="#5d4037" strokeWidth={3} />)}
      <circle cx={d.x - 40} cy={y + 120} r={18 * g} fill="#fff" stroke="#111" strokeWidth={4} /><circle cx={d.x + 40} cy={y + 120} r={18 * g} fill="#fff" stroke="#111" strokeWidth={4} />
      <circle cx={d.x - 40} cy={y + 124} r={7 * g} fill="#111" /><circle cx={d.x + 40} cy={y + 124} r={7 * g} fill="#111" />
      <path d={`M${d.x - 70} ${y + 190} Q${d.x} ${y + 190 + 90 * g} ${d.x + 70} ${y + 190} Z`} fill="#3a0a0a" stroke="#111" strokeWidth={5} opacity={g} />
      {g > 0 && [-50, -25, 0, 25, 50].map((k) => <rect key={k} x={d.x + k - 9} y={y + 190} width={18} height={20 * g} fill="#fff" stroke="#111" strokeWidth={2} />)}</g>;}
    return <rect x={x} y={y} width={DOORW} height={DOORH} fill="#120a18" />;
  };
  return <g>
    <rect x={x - 16} y={y - 16} width={DOORW + 32} height={DOORH + 16} fill="#5b2a1e" stroke="#111" strokeWidth={6} />
    {inner()}
    <g transform={`translate(${x} 0) scale(${1 - ang * 0.92} 1)`}>
      <rect x={0} y={y} width={DOORW} height={DOORH} fill="#7b3f24" stroke="#111" strokeWidth={6} />
      <rect x={22} y={y + 26} width={DOORW - 44} height={120} rx={6} fill="#8d4a2b" stroke="#111" strokeWidth={4} />
      <rect x={22} y={y + 170} width={DOORW - 44} height={130} rx={6} fill="#8d4a2b" stroke="#111" strokeWidth={4} />
      <circle cx={DOORW - 26} cy={y + 170} r={10} fill="#e0b030" stroke="#111" strokeWidth={3} />
      <rect x={DOORW / 2 - 30} y={y - 4} width={60} height={34} rx={6} fill="#e0b030" stroke="#111" strokeWidth={4} />
      <text x={DOORW / 2} y={y + 24} textAnchor="middle" fontFamily={FONT} fontSize={28} fill="#3a1d0f">{d.n}</text>
    </g>
  </g>;
};

const Mirror: React.FC<{m: any; t: number; sc: any}> = ({m, t, sc}) => {
  const id = 'mir' + m.i;
  const dark = D.ev.filter((e: any) => e.k === 'candlesout' && t >= e.t && t < e.t + e.d).length > 0;
  // reflejo: la bola viva que tiene delante (o la atrapada dentro)
  const trapped = m.trap && t >= m.trap.t0 ? m.trap : null;
  const ref = m.who && !trapped ? m.who : null;
  let refl: any = null;
  if (ref && t < outT(ref) + 0.2) {
    const lag = m.lag && t >= m.lag[0] && t < m.lag[1] ? 0.5 : 0.0;
    const b = ballAt(ref, t - lag);
    refl = <g transform={`translate(${m.x - (b.x - m.x) * 0.4} ${m.y + m.h * 0.2}) scale(-0.9 0.9)`} opacity={0.8}>
      <g transform={`translate(-108 -114)`}><Ball3 c={ref} r={72} t={t} mood={m.wink && t >= m.wink[0] && t < m.wink[1] ? 'smug' : moodAt(ref, t - lag)} blink={m.wink && t >= m.wink[0] && t < m.wink[1]} seed={m.i + 50} /></g></g>;
  }
  return <g>
    <defs><clipPath id={id}><rect x={m.x - m.w / 2} y={m.y - m.h / 2} width={m.w} height={m.h} rx={8} /></clipPath>
      <linearGradient id={id + 'g'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5c6f91" /><stop offset="0.5" stopColor="#273248" /><stop offset="1" stopColor="#151b2a" /></linearGradient></defs>
    <rect x={m.x - m.w / 2 - 6} y={m.y - m.h / 2 - 6} width={m.w + 12} height={m.h + 12} rx={10} fill="none" stroke="#e0b030" strokeWidth={5} />
    <g clipPath={`url(#${id})`}>
      <rect x={m.x - m.w} y={m.y - m.h} width={m.w * 2} height={m.h * 2} fill={`url(#${id}g)`} />
      {refl}
      {trapped && (() => {const u = t - trapped.t0; const bang = Math.sin(u * 18) * clamp(u - 0.8) * 6;
        return <g transform={`translate(${m.x + bang} ${m.y + 40}) scale(0.9)`} style={{filter: 'saturate(0.6) brightness(0.9)'}}>
          <g transform="translate(-108 -114)"><Ball3 c={trapped.c} r={72} t={t} mood={u < 0.8 ? 'shock' : (u % 3 < 1.6 ? 'cry' : 'panic')} talk={u > 0.8 ? Math.abs(Math.sin(u * 9)) * 0.7 : 0} seed={m.i} /></g></g>;})()}
      <path d={`M${m.x - m.w / 2} ${m.y - m.h / 3} L${m.x + m.w / 2} ${m.y - m.h} L${m.x + m.w / 2} ${m.y - m.h + 50} L${m.x - m.w / 2} ${m.y - m.h / 3 + 70} Z`} fill="#fff" opacity={0.16} />
      {dark && <rect x={m.x - m.w} y={m.y - m.h} width={m.w * 2} height={m.h * 2} fill="#000" opacity={0.25} />}
    </g>
    {trapped && t > trapped.t0 + 0.4 && <g stroke="#fff" strokeWidth={3} opacity={0.75} fill="none">
      <path d={`M${m.x - 10} ${m.y - 20} l-40 -50 m40 50 l50 -30 m-50 30 l-20 60 m20 -60 l60 30`} /></g>}
  </g>;
};

const Food: React.FC<{k: string; x: number; y: number; t: number}> = ({k, x, y}) => {
  const plate = <ellipse cx={0} cy={0} rx={62} ry={18} fill="#f5f5f5" stroke="#111" strokeWidth={4} />;
  let f: React.ReactNode = null;
  if (k === 'pizza') f = <g><ellipse cx={0} cy={-6} rx={50} ry={14} fill="#e9a23b" stroke="#111" strokeWidth={4} /><ellipse cx={0} cy={-7} rx={42} ry={11} fill="#e8472b" />{[-24, -6, 12, 28].map((q, i) => <rect key={q} x={q - 6} y={-12 + (i % 2) * 6} width={12} height={7} fill="#ffe14d" stroke="#111" strokeWidth={2} />)}</g>;
  if (k === 'tea') f = <g><path d="M-26 -40 L26 -40 L20 -6 L-20 -6 Z" fill="#fff" stroke="#111" strokeWidth={4} /><ellipse cx={0} cy={-40} rx={26} ry={7} fill="#5a8f3a" stroke="#111" strokeWidth={3} /><path d="M26 -34 Q44 -30 24 -16" stroke="#111" strokeWidth={5} fill="none" /><path d="M-6 -52 Q-14 -66 -4 -80 M8 -52 Q0 -66 10 -80" stroke="#7fff7a" strokeWidth={4} fill="none" opacity={0.8} /></g>;
  if (k === 'paella') f = <g><ellipse cx={0} cy={-6} rx={54} ry={15} fill="#2b2b2b" stroke="#111" strokeWidth={4} /><ellipse cx={0} cy={-8} rx={46} ry={11} fill="#f2b705" />{[-26, -4, 18].map((q) => <ellipse key={q} cx={q} cy={-10} rx={8} ry={4} fill="#e85d3a" stroke="#111" strokeWidth={2} />)}</g>;
  if (k === 'tacos') f = <g>{[-20, 20].map((q) => <g key={q}><path d={`M${q - 26} -6 Q${q} -50 ${q + 26} -6 Z`} fill="#f4c96b" stroke="#111" strokeWidth={4} /><path d={`M${q - 18} -12 Q${q} -38 ${q + 18} -12`} stroke="#4caf50" strokeWidth={6} fill="none" /></g>)}</g>;
  if (k === 'burger') f = <g><path d="M-40 -30 Q0 -76 40 -30 Z" fill="#d9952f" stroke="#111" strokeWidth={4} /><rect x={-42} y={-30} width={84} height={10} fill="#4caf50" stroke="#111" strokeWidth={3} /><rect x={-40} y={-20} width={80} height={12} rx={4} fill="#5d3a1a" stroke="#111" strokeWidth={3} /><rect x={-38} y={-9} width={76} height={8} rx={4} fill="#d9952f" stroke="#111" strokeWidth={3} /></g>;
  if (k === 'soup') f = <g><path d="M-34 -24 Q0 16 34 -24 Z" fill="#6d4c41" stroke="#111" strokeWidth={4} /><ellipse cx={0} cy={-24} rx={34} ry={7} fill="#7cb342" stroke="#111" strokeWidth={3} /></g>;
  if (k === 'curry') f = <g><ellipse cx={0} cy={-8} rx={44} ry={12} fill="#e3a72f" stroke="#111" strokeWidth={4} /><ellipse cx={-14} cy={-10} rx={16} ry={6} fill="#fff" /></g>;
  if (k === 'sausage') f = <g>{[-12, 12].map((q) => <rect key={q} x={-34} y={q / 2 - 18} width={68} height={16} rx={8} fill="#b5532a" stroke="#111" strokeWidth={4} />)}</g>;
  return <g transform={`translate(${x} ${y})`}>{plate}{f}</g>;
};

// ------------------------------------------------------------------ capas por escena
const Under: React.FC<{t: number; sc: any}> = ({t, sc}) => {
  const X = D.extra;
  if (sc.kind === 'hall') return <g>{X.doors.map((d: any) => <Door key={d.n} d={d} t={t} />)}</g>;
  if (sc.kind === 'mirror') return <g>{X.mirrors.map((m: any) => <Mirror key={m.i} m={m} t={t} sc={sc} />)}</g>;
  if (sc.kind === 'lobby') {
    const ring = D.ev.find((e: any) => e.k === 'bell' && t >= e.t && t < e.t + 0.8);
    const b = X.bell; const sh = ring ? Math.sin((t - ring.t) * 60) * 5 * (1 - (t - ring.t) / 0.8) : 0;
    return <g transform={`translate(${b[0] + sh} ${b[1]})`}>
      <ellipse cx={0} cy={4} rx={44} ry={10} fill="#000" opacity={0.25} />
      <path d="M-36 0 Q-36 -46 0 -46 Q36 -46 36 0 Z" fill="#e0b030" stroke="#111" strokeWidth={5} />
      <rect x={-44} y={-4} width={88} height={10} rx={4} fill="#b8860b" stroke="#111" strokeWidth={4} />
      <circle cx={0} cy={-52} r={8} fill="#e0b030" stroke="#111" strokeWidth={4} />
      <path d="M-14 -36 Q-8 -40 0 -38" stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} />
      {ring && [1, 2, 3].map((k) => <path key={k} d={`M${-50 - k * 18} ${-40 - k * 8} q-10 20 0 40 M${50 + k * 18} ${-40 - k * 8} q10 20 0 40`} stroke="#ffe14d" strokeWidth={5} fill="none" opacity={1 - (t - ring.t) / 0.8} />)}
    </g>;
  }
  return null;
};
const Front: React.FC<{t: number; sc: any}> = ({t, sc}) => {
  const X = D.extra;
  if (sc.kind === 'banquet') {
    const T = X.table;
    return <g>
      <rect x={T.x0} y={T.y} width={T.x1 - T.x0} height={36} fill="#f3eee6" stroke="#111" strokeWidth={6} />
      <path d={`M${T.x0} ${T.y + 36} L${T.x1} ${T.y + 36} L${T.x1 + 10} ${T.y + 200} L${T.x0 - 10} ${T.y + 200} Z`} fill="#e9e1d4" stroke="#111" strokeWidth={6} />
      {Array.from({length: 14}).map((_, k) => <path key={k} d={`M${T.x0 + k * (T.x1 - T.x0) / 14} ${T.y + 40} q20 160 0 160`} stroke="#cfc4b2" strokeWidth={4} fill="none" />)}
      <rect x={T.x0 - 10} y={T.y + 196} width={T.x1 - T.x0 + 20} height={18} fill="#7a1f2b" stroke="#111" strokeWidth={5} />
      {X.plates.map((p: any) => {const gone = p.eat && t > p.eat ? clamp((t - p.eat) / 1.2) : 0; return <g key={p.c} opacity={1 - gone * 0.0}><g transform={`translate(0 ${0})`}>{gone < 1 ? <g opacity={1 - gone}><Food k={p.k} x={p.x} y={T.y + 6} t={t} /></g> : <Food k="none" x={p.x} y={T.y + 6} t={t} />}</g></g>;})}
      {X.candles.map((x: number) => <Candle key={x} x={x} y={T.y - 8} s={0.8} t={t + x} />)}
    </g>;
  }
  if (sc.kind === 'boiler') {
    const P = X.pipe, B = X.barrel, K = X.blanket;
    const lid = D.ev.find((e: any) => e.k === 'lid' && t >= e.t);
    const off = D.ev.find((e: any) => e.k === 'blanketoff' && t >= e.t);
    return <g>
      <rect x={P[0] - 22} y={P[1] - 420} width={44} height={420} fill="#7d8a96" stroke="#111" strokeWidth={6} />
      <rect x={P[0] - 30} y={P[1] - 300} width={60} height={22} rx={6} fill="#5c6670" stroke="#111" strokeWidth={5} />
      <rect x={P[0] - 30} y={P[1] - 120} width={60} height={22} rx={6} fill="#5c6670" stroke="#111" strokeWidth={5} />
      <path d={`M${P[0] - 10} ${P[1] - 410} L${P[0] - 10} ${P[1]}`} stroke="#fff" strokeWidth={6} opacity={0.25} />
      <g>
        <path d={`M${B[0] - 78} ${B[1] - 170} Q${B[0] - 92} ${B[1] - 85} ${B[0] - 78} ${B[1]} L${B[0] + 78} ${B[1]} Q${B[0] + 92} ${B[1] - 85} ${B[0] + 78} ${B[1] - 170} Z`} fill="#8d5a2b" stroke="#111" strokeWidth={6} />
        {[-130, -45].map((q) => <path key={q} d={`M${B[0] - 86} ${B[1] + q} L${B[0] + 86} ${B[1] + q}`} stroke="#3e3e3e" strokeWidth={12} />)}
        {[-40, 0, 40].map((q) => <path key={q} d={`M${B[0] + q} ${B[1] - 168} L${B[0] + q} ${B[1]}`} stroke="#6d4520" strokeWidth={4} />)}
        <g transform={lid ? `translate(${B[0] + eout((t - lid.t) / 0.4) * 140} ${B[1] - 172 - Math.sin(clamp((t - lid.t) / 0.4) * Math.PI) * 90}) rotate(${eout((t - lid.t) / 0.4) * 140})` : `translate(${B[0]} ${B[1] - 172})`}>
          <ellipse cx={0} cy={0} rx={80} ry={16} fill="#6d4520" stroke="#111" strokeWidth={6} /></g>
      </g>
      {(() => {const u = off ? eout((t - off.t) / 0.5) : 0; const z = 1 + Math.sin(t * 2.4) * 0.05;
        return <g transform={`translate(${K[0] + u * 260} ${K[1] - u * 140}) rotate(${u * 40})`} opacity={1 - clamp((u - 0.7) / 0.3)}>
          <path d={`M-110 0 Q-120 ${-90 * z} -40 ${-110 * z} Q40 ${-130 * z} 90 ${-80 * z} Q120 -40 112 0 Z`} fill="#4361ee" stroke="#111" strokeWidth={6} />
          {[-60, -10, 40].map((q) => <path key={q} d={`M${q} ${-100 * z} L${q + 20} -4`} stroke="#ffd23f" strokeWidth={6} opacity={0.8} />)}
        </g>;})()}
    </g>;
  }
  return null;
};

// ------------------------------------------------------------------ burbujas
let _ctx: CanvasRenderingContext2D | null = null;
const measure = (s: string, fs: number) => {if (typeof document !== 'undefined') {if (!_ctx) _ctx = document.createElement('canvas').getContext('2d'); if (_ctx) {_ctx.font = `${fs}px "Lilita One"`; return _ctx.measureText(s).width;}} return s.length * fs * 0.5;};
const wrap = (txt: string, fs: number, maxW: number) => {const words = txt.split(' '); const lines: string[] = []; let cur = '';
  for (const w of words) {const tr = cur ? cur + ' ' + w : w; if (measure(tr, fs) > maxW && cur) {lines.push(cur); cur = w;} else cur = tr;} if (cur) lines.push(cur); return lines;};
const Bubble: React.FC<{x: number; y: number; line: any; t: number}> = ({x, y, line, t}) => {
  const fs = 40; const lines = wrap(line.txt, fs, 560);
  const bw = Math.max(...lines.map((l) => measure(l, fs))) + 56; const bh = lines.length * fs * 1.12 + 34;
  const k = pop((t - line.t0) / 0.22) * clamp((line.t1 - t) / 0.15);
  let bx = clamp(x - bw / 2, 30, W - bw - 30); let by = y - bh - 46;
  let below = false; if (by < 110) {by = y + 60; below = true;}
  const tx = clamp(x, bx + 30, bx + bw - 30);
  return <g transform={`translate(${tx} ${below ? by : by + bh}) scale(${k}) translate(${-tx} ${-(below ? by : by + bh)})`}>
    <path d={below ? `M${tx - 18} ${by + 2} L${x} ${y + 26} L${tx + 18} ${by + 2} Z` : `M${tx - 18} ${by + bh - 2} L${x} ${y - 26} L${tx + 18} ${by + bh - 2} Z`} fill="#fff" stroke="#111" strokeWidth={6} strokeLinejoin="round" />
    <rect x={bx} y={by} width={bw} height={bh} rx={26} fill="#fff" stroke="#111" strokeWidth={6} />
    <path d={below ? `M${tx - 15} ${by + 6} L${tx + 15} ${by + 6}` : `M${tx - 15} ${by + bh - 5} L${tx + 15} ${by + bh - 5}`} stroke="#fff" strokeWidth={10} />
    {lines.map((l, i) => <text key={i} x={bx + bw / 2} y={by + 22 + fs * 0.85 + i * fs * 1.12} textAnchor="middle" fontFamily={FONT} fontSize={fs} fill="#111">{l}</text>)}
  </g>;
};

// ------------------------------------------------------------------ mundo
const World: React.FC<{t: number; sc: any; cam: any}> = ({t, sc, cam}) => {
  const all = Object.keys(D.balls);
  const vis = all.filter((c) => D.balls[c].scene === undefined || true).map((c) => ({c, s: ballAt(c, t)})).filter((q) => q.s.vis);
  vis.sort((a, b) => a.s.y - b.s.y);
  const line = lineAt(t);
  const spk = line ? D.balls[line.who] && ballAt(line.who, t) : null;
  const tiles = Math.ceil(sc.w / W);
  const fates = D.fx.filter((f: any) => t >= f.t0 && t < f.t1);
  return (
    <g transform={`translate(${W / 2 - cam.x * cam.z} ${H / 2 - cam.y * cam.z}) scale(${cam.z})`}>
      {Array.from({length: tiles}).map((_, i) => <image key={i} href={HB('bg/' + sc.bg + '.jpg')} x={i % 2 ? 0 : i * W} y={0} width={W} height={H} preserveAspectRatio="xMidYMid slice"
        transform={i % 2 ? `translate(${(i + 1) * W} 0) scale(-1 1)` : undefined} />)}
      <BgFX t={t} sc={sc} />
      <Under t={t} sc={sc} />
      {fates.filter((f: any) => f.k === 'hands').map((f: any, i: number) => <g key={'h' + i}><Hands x={f.x} y={f.y} u={(t - f.t0) / (f.t1 - f.t0)} s={f.s} t={t} /></g>)}
      {vis.map(({c, s}) => {
        const mood = moodAt(c, t); const talk = talkOf(c, t);
        const look = spk && line.who !== c ? clamp((spk.x - s.x) / 300, -1, 1) : (s.moving ? 0.6 * Math.sign(1) : Math.sin(t * 0.5 + cid(c)) * 0.3);
        const blink = (t * 0.7 + hash(cid(c)) * 5) % 3.3 < 0.12;
        const st = D.balls[c].stone ? clamp((t - D.balls[c].stone) / 1.3) : 0;
        const sink = D.balls[c].sink; // [t0, floorY]
        const clip = sink && t >= sink[0] ? `url(#sk${c})` : undefined;
        const sh = D.balls[c].shiver && inside(D.balls[c].shiver, t) ? Math.sin(t * 50 + cid(c)) * 3 : 0;
        return <g key={c}>
          {sink && <defs><clipPath id={`sk${c}`}><rect x={s.x - 400} y={-2000} width={800} height={2000 + sink[1]} /></clipPath></defs>}
          <g clipPath={clip}>
            <ellipse cx={s.x} cy={(D.balls[c].ground ? D.balls[c].ground : s.y) + s.r * 0.98} rx={s.r * 0.85 * (1 - clamp(((D.balls[c].ground || s.y) - s.y) / 300) * 0.5)} ry={s.r * 0.18} fill="#000" opacity={st > 0.5 ? 0.3 : 0.28} />
            <g transform={`translate(${s.x + sh} ${s.y + s.r * (1 - s.sq)}) rotate(${s.rot}) scale(${1 + (1 - s.sq) * 0.6} ${s.sq})`}>
              <g transform={`translate(${-s.r * 1.5} ${-s.r * 1.9})`}>
                <Ball3 c={c} r={s.r} t={t} mood={mood} talk={talk} look={look} blink={blink} stone={st} seed={cid(c)} />
              </g>
            </g>
          </g>
        </g>;
      })}
      {fates.filter((f: any) => f.k === 'handsfront').map((f: any, i: number) => <g key={'hf' + i}><Hands x={f.x} y={f.y} u={(t - f.t0) / (f.t1 - f.t0)} s={f.s} t={t} /></g>)}
      <Front t={t} sc={sc} />
      {fates.filter((f: any) => f.k === 'ghost').map((f: any, i: number) => {
        const u = (t - f.t0) / (f.t1 - f.t0); const p = f.path; let k = 0; while (k < p.length - 2 && p[k + 1][0] <= u) k++;
        const a = p[k], b = p[k + 1]; const e = ease((u - a[0]) / Math.max(0.001, b[0] - a[0]));
        const fo = clamp((f.t1 - t) / 0.5);
        return <Ghost key={'g' + i} x={lerp(a[1], b[1], e)} y={lerp(a[2], b[2], e)} s={f.s} t={t} seed={i * 3 + f.t0} boo={f.boo ? clamp((u - f.boo) * 6) : 0} arms={f.arms || 0} tint={f.tint || '#f4f1ff'} op={(f.op || 0.9) * fo * clamp((t - f.t0) / 0.3)} flip={f.flip} />;
      })}
      {fates.filter((f: any) => f.k === 'poof').map((f: any, i: number) => {const u = (t - f.t0) / (f.t1 - f.t0);
        return <g key={'p' + i} opacity={1 - u}>{Array.from({length: 9}).map((_, k) => {const a = k / 9 * Math.PI * 2; return <circle key={k} cx={f.x + Math.cos(a) * 90 * eout(u)} cy={f.y + Math.sin(a) * 60 * eout(u)} r={40 * (1 - u * 0.4)} fill={f.col || (k % 2 ? '#ece8f6' : '#cfc8e0')} stroke="#5b5470" strokeWidth={3} />;})}</g>;})}
      {fates.filter((f: any) => f.k === 'confetti').map((f: any, i: number) => {const u = t - f.t0;
        return <g key={'c' + i}>{Array.from({length: 140}).map((_, k) => {const a = hash(k + f.x) * Math.PI * 2; const v = 400 + hash(k + 3) * 700;
          const x = f.x + Math.cos(a) * v * u * 0.8; const y = f.y - Math.abs(Math.sin(a)) * v * u + 520 * u * u;
          return <rect key={k} x={x} y={y} width={22} height={12} fill={['#ff4d4d', '#ffd23f', '#3cc8ff', '#5fe06a', '#c86bff'][k % 5]} transform={`rotate(${u * 400 + k * 40} ${x} ${y})`} opacity={clamp((f.t1 - t) / 0.6)} />;})}</g>;})}
      <Concierge t={t} />
    </g>
  );
};

// fondos vivos
const BgFX: React.FC<{t: number; sc: any}> = ({t, sc}) => {
  const fog = <g opacity={0.33}>{[0, 1, 2, 3, 4, 5].map((k) => {const x = ((t * (14 + k * 4) + k * 420) % (sc.w + 800)) - 400; return <ellipse key={k} cx={x} cy={H - 90 - (k % 3) * 40} rx={420} ry={60} fill="#cdb8ff" opacity={0.35} />;})}</g>;
  if (sc.kind === 'ext') return <g>
    {Array.from({length: 120}).map((_, k) => {const x = (hash(k) * sc.w * 1.2 + t * 260) % (sc.w + 100) - 50; const y = (hash(k + 7) * H + t * 1500) % (H + 60) - 30;
      return <path key={k} d={`M${x} ${y} l-10 34`} stroke="#bcd" strokeWidth={2.4} opacity={0.5} />;})}{fog}</g>;
  if (sc.kind === 'roof') {const k = clamp((t - (D.extra.sunrise || 0)) / 8); return <g><defs><radialGradient id="sun"><stop offset="0" stopColor="#fff4c2" stopOpacity={1} /><stop offset="0.25" stopColor="#ffd166" stopOpacity={0.9} /><stop offset="1" stopColor="#ff8c42" stopOpacity={0} /></radialGradient></defs>
      <circle cx={1640} cy={690 - k * 190} r={140 + k * 220} fill="url(#sun)" opacity={k} />
      <rect x={0} y={0} width={sc.w} height={H} fill="#ffb26b" opacity={k * 0.18} /></g>;}
  return fog;
};

// ------------------------------------------------------------------ HUD (sin texto)
const HUD: React.FC<{t: number}> = ({t}) => {
  if (t < D.hud0) return null;
  const all = D.cast as string[];
  const n = all.length; const sz = 54; const gap = 10; const tw = n * sz + (n - 1) * gap;
  const x0 = (W - tw) / 2;
  const night = clamp((t - D.hud0) / (D.sunrise - D.hud0));
  return <g>
    <g transform={`translate(${x0 - 22} ${H - 92})`}>
      <rect x={0} y={0} width={tw + 44} height={78} rx={22} fill="#140b22" opacity={0.82} stroke="#d4a017" strokeWidth={5} />
      {all.map((c, i) => {const o = outT(c); const dead = t >= o; const u = dead ? clamp((t - o) / 0.45) : 0;
        return <g key={c} transform={`translate(${22 + i * (sz + gap) + sz / 2} 39) scale(${dead ? 1 + Math.sin(clamp(u) * Math.PI) * 0.4 : 1})`}>
          <image href={HB('balls/' + c.toLowerCase() + '.png')} x={-sz / 2} y={-sz / 2} width={sz} height={sz} style={{filter: dead ? `grayscale(${u}) brightness(${1 - u * 0.45})` : 'none'}} />
          {dead && <g opacity={u} stroke="#e01e37" strokeWidth={7} strokeLinecap="round"><path d="M-18 -18 L18 18 M18 -18 L-18 18" /></g>}
        </g>;})}
    </g>
    <g transform="translate(40 34)">
      <rect x={0} y={0} width={380} height={64} rx={20} fill="#140b22" opacity={0.82} stroke="#d4a017" strokeWidth={5} />
      <rect x={70} y={24} width={240} height={16} rx={8} fill="#2d1f45" />
      <rect x={70} y={24} width={240 * night} height={16} rx={8} fill="url(#nightbar)" />
      <circle cx={38} cy={32} r={18} fill="#f1f1f1" stroke="#111" strokeWidth={4} /><circle cx={46} cy={26} r={15} fill="#140b22" />
      <circle cx={342} cy={32} r={17} fill="#ffd166" stroke="#111" strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <path key={k} d={`M${342 + Math.cos(k * Math.PI / 4) * 21} ${32 + Math.sin(k * Math.PI / 4) * 21} l${Math.cos(k * Math.PI / 4) * 7} ${Math.sin(k * Math.PI / 4) * 7}`} stroke="#ffd166" strokeWidth={4} />)}
      <g transform={`translate(${70 + 240 * night} 32) scale(0.2)`}><Ghost x={0} y={0} s={1} t={t} seed={5} op={1} /></g>
    </g>
  </g>;
};

// cortina de humo morado para tapar los cortes (nunca negro)
const Wipe: React.FC<{t: number}> = ({t}) => {
  const w = D.wipes.find((v: number) => t >= v - 0.3 && t < v + 0.3); if (w === undefined) return null;
  const u = (t - (w - 0.3)) / 0.6; const k = Math.sin(clamp(u) * Math.PI) * 0.82;
  return <g opacity={k}>{Array.from({length: 14}).map((_, i) => <circle key={i} cx={hash(i) * W} cy={hash(i + 9) * H} r={260 + 340 * k} fill={i % 2 ? '#3c1a5b' : '#5a2a82'} />)}</g>;
};

// ------------------------------------------------------------------ principal
export const HotelVideo: React.FC = () => {
  const f = useCurrentFrame();
  let t = f / FPS;
  const vt = t;
  const hk = D.hook.find((h: any) => t >= h[0] && t < h[1]);
  if (hk) t = hk[2] + (t - hk[0]);
  const sc = sceneAt(t);
  const cam = camAt(t);
  const fl = D.ev.filter((e: any) => (e.k === 'lightning' || e.k === 'flash' || e.k === 'red') && vt >= e.t && vt < e.t + (e.d || 0.5));
  const dark = D.ev.find((e: any) => e.k === 'candlesout' && t >= e.t && t < e.t + e.d);
  return (
    <AbsoluteFill style={{background: '#1a0f26'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="glow"><stop offset="0" stopColor="#ffcf6b" stopOpacity={0.9} /><stop offset="1" stopColor="#ffcf6b" stopOpacity={0} /></radialGradient>
          <radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#0a0012" stopOpacity={0.78} /></radialGradient>
          <linearGradient id="nightbar" x1="0" x2="1"><stop offset="0" stopColor="#5a2a82" /><stop offset="1" stopColor="#ffb627" /></linearGradient>
        </defs>
        <g style={{filter: sc.tint || undefined}}><World t={t} sc={sc} cam={cam} /></g>
        {(() => {const line = lineAt(t); if (!line || line.who === 'HOST' || line.who === 'NARR' || hk) return null;
          let x = 0, y = 0;
          if (line.ax !== undefined) {x = line.ax; y = line.ay;} else {const b = ballAt(line.who, t); if (!b.vis) return null; x = b.x; y = b.y - b.r * 1.05;}
          return <Bubble x={(x - cam.x) * cam.z + W / 2} y={(y - cam.y) * cam.z + H / 2} line={line} t={t} />;})()}
        {dark && <rect x={0} y={0} width={W} height={H} fill="#05000c" opacity={0.62 * clamp((t - dark.t) / 0.3) * clamp((dark.t + dark.d - t) / 0.3)} />}
        <rect x={0} y={0} width={W} height={H} fill="url(#vig)" />
        {fl.map((e: any, i: number) => {const u = (vt - e.t) / (e.d || 0.5); const k = e.k === 'lightning' ? (u < 0.15 ? 1 : u < 0.3 ? 0.2 : u < 0.4 ? 0.8 : 1 - u) : 1 - u;
          return <rect key={i} x={0} y={0} width={W} height={H} fill={e.k === 'red' ? '#d00000' : '#fff'} opacity={k * (e.k === 'red' ? 0.32 : e.k === 'lightning' ? 0.75 : 0.85)} />;})}
        <Wipe t={vt} />
        {!hk && <HUD t={vt} />}
        {hk && <g opacity={clamp((vt - hk[0]) / 0.2)}><rect x={0} y={0} width={W} height={H} fill="none" stroke="#e01e37" strokeWidth={14} opacity={0.6} /></g>}
      </svg>
    </AbsoluteFill>
  );
};
