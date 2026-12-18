import React from 'react';
import {staticFile} from 'remotion';

// bola de pais estilo ref: sin boca, contorno gordo, brillo arriba izq, mejillas rosas
export type Mood = 'n' | 'happy' | 'sad' | 'cry' | 'shock' | 'annoy' | 'closed' | 'worry' | 'smug' | 'wide' | 'sleep' | 'look';

type P = {c: string; r: number; mood?: Mood; lx?: number; ly?: number; blink?: boolean; acc?: string | null; bandage?: boolean; t?: number; gray?: number};

const INK = '#1d1d29';

export const Ball: React.FC<P> = ({c, r, mood = 'n', lx = 0, ly = 0, blink, acc, bandage, t = 0, gray = 0}) => {
  const id = `b${c}${Math.round(r)}`;
  const ex = r * 0.29, ey = -r * 0.06, erx = r * 0.2, ery = r * 0.235;
  const sw = r * 0.05;
  let m = mood;
  if (blink && (m === 'n' || m === 'look' || m === 'worry' || m === 'sad' || m === 'wide')) m = 'closed';
  const pr = m === 'shock' || m === 'wide' ? r * 0.06 : r * 0.095;
  const px = lx * erx * 0.42, py = ly * ery * 0.4 + (m === 'sad' || m === 'cry' ? ery * 0.25 : 0);
  const eyes = () => {
    if (m === 'happy') return [-1, 1].map((s) => <path key={s} d={`M${s * ex - erx * 0.95} ${ey + ery * 0.25} Q${s * ex} ${ey - ery * 1.05} ${s * ex + erx * 0.95} ${ey + ery * 0.25}`} fill="none" stroke={INK} strokeWidth={sw * 1.05} strokeLinecap="round" />);
    if (m === 'closed' || m === 'sleep') return [-1, 1].map((s) => <path key={s} d={`M${s * ex - erx * 0.9} ${ey} Q${s * ex} ${ey + ery * 0.8} ${s * ex + erx * 0.9} ${ey}`} fill="none" stroke={INK} strokeWidth={sw * 1.05} strokeLinecap="round" />);
    return [-1, 1].map((s) => {
      const cx = s * ex;
      const sc = m === 'shock' || m === 'wide' ? 1.12 : 1;
      return (
        <g key={s}>
          <ellipse cx={cx} cy={ey} rx={erx * sc} ry={ery * sc} fill="#fff" stroke={INK} strokeWidth={sw} />
          <circle cx={cx + px} cy={ey + py} r={pr} fill={INK} />
          <circle cx={cx + px - pr * 0.35} cy={ey + py - pr * 0.4} r={pr * 0.35} fill="#fff" />
          {(m === 'annoy' || m === 'smug') && (
            <path d={`M${cx - erx * 1.15} ${ey - ery * 1.2} L${cx + erx * 1.15} ${ey - ery * 1.2} L${cx + erx * 1.15} ${ey - ery * (m === 'smug' ? 0.05 : 0.15)} L${cx - erx * 1.15} ${ey - ery * (m === 'smug' ? 0.05 : 0.15)} Z`} fill={`url(#${id}g)`} />
          )}
          {(m === 'annoy' || m === 'smug') && <line x1={cx - erx * 1.0} y1={ey - ery * (m === 'smug' ? 0.05 : 0.15)} x2={cx + erx * 1.0} y2={ey - ery * (m === 'smug' ? 0.05 : 0.15)} stroke={INK} strokeWidth={sw} strokeLinecap="round" />}
        </g>
      );
    });
  };
  const brows = () => {
    if (m === 'sad' || m === 'cry' || m === 'worry') return [-1, 1].map((s) => <path key={s} d={`M${s * ex - erx * 0.8} ${ey - ery * (s < 0 ? 1.25 : 1.6)} L${s * ex + erx * 0.8} ${ey - ery * (s < 0 ? 1.6 : 1.25)}`} stroke={INK} strokeWidth={sw * 0.95} strokeLinecap="round" />);
    if (m === 'annoy') return [-1, 1].map((s) => <path key={s} d={`M${s * ex - erx * 0.8} ${ey - ery * (s < 0 ? 1.55 : 1.3)} L${s * ex + erx * 0.8} ${ey - ery * (s < 0 ? 1.3 : 1.55)}`} stroke={INK} strokeWidth={sw * 0.95} strokeLinecap="round" />);
    return null;
  };
  const cheeks = m === 'happy' || m === 'smug' || m === 'closed' || m === 'n' || m === 'look';
  return (
    <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{overflow: 'visible', position: 'absolute', left: -r * 1.3, top: -r * 1.3, filter: gray ? `grayscale(${gray})` : undefined}}>
      <defs>
        <clipPath id={`${id}c`}><circle r={r} /></clipPath>
        <radialGradient id={`${id}s`} cx="0.32" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </radialGradient>
        <linearGradient id={`${id}g`}><stop stopColor="#000" stopOpacity="0" /></linearGradient>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        {c === 'es' ? (
          <g>
            {/* españa a mano: franjas + escudito a la izq (si no el escudo queda entre los ojos) */}
            <rect x={-r} y={-r} width={r * 2} height={r * 2} fill="#c60b1e" />
            <rect x={-r} y={-r * 0.5} width={r * 2} height={r} fill="#ffc400" />
            <svg x={-r * 0.92} y={-r * 0.34} width={r * 0.36} height={r * 0.52} viewBox="105 165 135 200" preserveAspectRatio="xMidYMid meet"><image href={staticFile('hosp/f/es.svg')} width={512} height={512} /></svg>
          </g>
        ) : (
          <image href={staticFile(`hosp/f/${c}.svg`)} x={-r} y={-r} width={r * 2} height={r * 2} preserveAspectRatio="none" />
        )}
        <circle r={r} fill={`url(#${id}s)`} />
        {(m === 'annoy' || m === 'smug') && null}
      </g>
      <ellipse cx={-r * 0.52} cy={-r * 0.56} rx={r * 0.17} ry={r * 0.1} transform={`rotate(-38 ${-r * 0.52} ${-r * 0.56})`} fill="#fff" opacity={0.45} />
      <circle r={r} fill="none" stroke={INK} strokeWidth={sw * 1.05} />
      {cheeks && [-1, 1].map((s) => <ellipse key={s} cx={s * r * 0.36} cy={ey + ery * 1.25} rx={r * 0.11} ry={r * 0.065} fill="#ff8fa3" opacity={0.6} />)}
      {brows()}
      {eyes()}
      {m === 'cry' && [-1, 1].map((s) => <path key={s} d={`M${s * ex - erx * 0.15} ${ey + ery * 0.9} Q${s * ex - erx * 0.3} ${ey + ery * 2.2 + Math.sin(t * 0.3 + s) * 3} ${s * ex - erx * 0.05} ${ey + ery * 3.2}`} fill="none" stroke="#5aa9e6" strokeWidth={r * 0.07} strokeLinecap="round" opacity={0.9} />)}
      {bandage && <g transform={`translate(${-r * 0.3} ${-r * 0.72}) rotate(-22)`}><rect x={-r * 0.33} y={-r * 0.1} width={r * 0.66} height={r * 0.2} rx={r * 0.08} fill="#f3dcc0" stroke="#c9a67f" strokeWidth={r * 0.025} /><rect x={-r * 0.1} y={-r * 0.07} width={r * 0.2} height={r * 0.14} rx={r * 0.03} fill="#e8c9a4" /></g>}
      {acc && <Acc a={acc} r={r} />}
    </svg>
  );
};

// accesorios por pais (gorros y cosas)
export const Acc: React.FC<{a: string; r: number}> = ({a, r}) => {
  const k = r * 0.045;
  switch (a) {
    case 'nurse':
      return (
        <g transform={`translate(${r * 0.05} ${-r * 0.88})`}>
          <path d={`M${-r * 0.45} ${r * 0.18} L${-r * 0.42} ${-r * 0.2} Q0 ${-r * 0.36} ${r * 0.42} ${-r * 0.2} L${r * 0.45} ${r * 0.18} Q0 ${r * 0.05} ${-r * 0.45} ${r * 0.18}Z`} fill="#fff" stroke={INK} strokeWidth={k} strokeLinejoin="round" />
          <rect x={-r * 0.05} y={-r * 0.2} width={r * 0.1} height={r * 0.28} fill="#e0312b" />
          <rect x={-r * 0.14} y={-r * 0.11} width={r * 0.28} height={r * 0.1} fill="#e0312b" />
        </g>
      );
    case 'helmet':
      return <g transform={`translate(0 ${-r * 0.5})`}><path d={`M${-r * 0.92} ${r * 0.05} Q${-r * 0.9} ${-r * 0.62} 0 ${-r * 0.62} Q${r * 0.9} ${-r * 0.62} ${r * 0.92} ${r * 0.05}Z`} fill="#3f6fb5" stroke={INK} strokeWidth={k} /><path d={`M${-r * 0.5} ${-r * 0.45} Q0 ${-r * 0.55} ${r * 0.5} ${-r * 0.45}`} stroke="#fff" strokeWidth={k * 1.4} fill="none" opacity={0.5} /></g>;
    case 'beret':
      return <g transform={`translate(${r * 0.15} ${-r * 0.9}) rotate(12)`}><ellipse rx={r * 0.62} ry={r * 0.2} fill="#24242e" stroke={INK} strokeWidth={k} /><path d={`M0 ${-r * 0.2} q${r * 0.05} ${-r * 0.14} ${r * 0.12} ${-r * 0.14}`} stroke="#24242e" strokeWidth={k * 1.6} strokeLinecap="round" fill="none" /></g>;
    case 'headband':
      return <g><path d={`M${-r * 1.02} ${-r * 0.42} Q0 ${-r * 0.62} ${r * 1.02} ${-r * 0.42} L${r * 1.0} ${-r * 0.3} Q0 ${-r * 0.5} ${-r * 1.0} ${-r * 0.3}Z`} fill="#fafafa" stroke="#bbb" strokeWidth={k * 0.4} /><circle cx={0} cy={-r * 0.48} r={r * 0.06} fill="#d62b3a" /><path d={`M${r * 0.98} ${-r * 0.38} l${r * 0.25} ${-r * 0.05} M${r * 0.98} ${-r * 0.36} l${r * 0.22} ${r * 0.1}`} stroke="#eee" strokeWidth={k * 1.8} strokeLinecap="round" /></g>;
    case 'cap':
      return <g transform={`translate(0 ${-r * 0.72})`}><path d={`M${-r * 0.72} ${r * 0.15} Q${-r * 0.7} ${-r * 0.42} 0 ${-r * 0.42} Q${r * 0.7} ${-r * 0.42} ${r * 0.72} ${r * 0.15}Z`} fill="#2e4a9e" stroke={INK} strokeWidth={k} /><path d={`M${r * 0.6} ${r * 0.12} Q${r * 0.95} ${r * 0.05} ${r * 1.12} ${r * 0.2} L${r * 0.66} ${r * 0.26}Z`} fill="#2e4a9e" stroke={INK} strokeWidth={k} strokeLinejoin="round" /></g>;
    case 'hardhat':
      return <g transform={`translate(0 ${-r * 0.74})`}><path d={`M${-r * 0.7} ${r * 0.12} Q${-r * 0.68} ${-r * 0.48} 0 ${-r * 0.48} Q${r * 0.68} ${-r * 0.48} ${r * 0.7} ${r * 0.12}Z`} fill="#f6c42a" stroke={INK} strokeWidth={k} /><rect x={-r * 0.86} y={r * 0.06} width={r * 1.72} height={r * 0.13} rx={r * 0.06} fill="#f6c42a" stroke={INK} strokeWidth={k} /><path d={`M0 ${-r * 0.46} L0 ${r * 0.06}`} stroke="#d8a512" strokeWidth={k * 2} /></g>;
    case 'sombrero':
      return <g transform={`translate(0 ${-r * 0.82})`}><ellipse rx={r * 1.18} ry={r * 0.22} fill="#e8c06a" stroke={INK} strokeWidth={k} /><path d={`M${-r * 0.42} 0 Q${-r * 0.36} ${-r * 0.62} 0 ${-r * 0.62} Q${r * 0.36} ${-r * 0.62} ${r * 0.42} 0Z`} fill="#e8c06a" stroke={INK} strokeWidth={k} /><path d={`M${-r * 0.4} ${-r * 0.08} Q0 ${r * 0.02} ${r * 0.4} ${-r * 0.08}`} stroke="#c0392b" strokeWidth={k * 2} fill="none" /></g>;
    case 'sunhat':
      return <g transform={`translate(0 ${-r * 0.8})`}><ellipse rx={r * 0.95} ry={r * 0.17} fill="#f2e2b3" stroke={INK} strokeWidth={k} /><path d={`M${-r * 0.48} 0 Q${-r * 0.44} ${-r * 0.42} 0 ${-r * 0.42} Q${r * 0.44} ${-r * 0.42} ${r * 0.48} 0Z`} fill="#f2e2b3" stroke={INK} strokeWidth={k} /><path d={`M${-r * 0.47} ${-r * 0.06} L${r * 0.47} ${-r * 0.06}`} stroke="#1f6fd1" strokeWidth={k * 2.2} /></g>;
    case 'shades':
      return <g transform={`translate(0 ${-r * 0.06})`}><rect x={-r * 0.56} y={-r * 0.2} width={r * 0.46} height={r * 0.3} rx={r * 0.12} fill="#1d1d29" /><rect x={r * 0.1} y={-r * 0.2} width={r * 0.46} height={r * 0.3} rx={r * 0.12} fill="#1d1d29" /><path d={`M${-r * 0.1} ${-r * 0.12} L${r * 0.1} ${-r * 0.12}`} stroke="#1d1d29" strokeWidth={k} /><rect x={-r * 0.48} y={-r * 0.15} width={r * 0.12} height={r * 0.06} rx={r * 0.03} fill="#fff" opacity={0.5} /></g>;
    case 'fez':
      return <g transform={`translate(${r * 0.05} ${-r * 0.86}) rotate(6)`}><path d={`M${-r * 0.3} ${r * 0.14} L${-r * 0.22} ${-r * 0.34} L${r * 0.22} ${-r * 0.34} L${r * 0.3} ${r * 0.14}Z`} fill="#b3202b" stroke={INK} strokeWidth={k} strokeLinejoin="round" /><path d={`M${r * 0.05} ${-r * 0.34} Q${r * 0.32} ${-r * 0.3} ${r * 0.34} ${-r * 0.02}`} stroke="#1d1d29" strokeWidth={k * 1.2} fill="none" /><circle cx={r * 0.34} cy={r * 0.02} r={r * 0.045} fill="#1d1d29" /></g>;
    case 'chef':
      return <g transform={`translate(0 ${-r * 0.9})`}><rect x={-r * 0.38} y={-r * 0.06} width={r * 0.76} height={r * 0.22} fill="#fff" stroke={INK} strokeWidth={k} /><path d={`M${-r * 0.38} 0 C${-r * 0.75} ${-r * 0.1} ${-r * 0.55} ${-r * 0.6} ${-r * 0.2} ${-r * 0.45} C${-r * 0.15} ${-r * 0.75} ${r * 0.2} ${-r * 0.75} ${r * 0.22} ${-r * 0.45} C${r * 0.55} ${-r * 0.6} ${r * 0.75} ${-r * 0.1} ${r * 0.38} 0Z`} fill="#fff" stroke={INK} strokeWidth={k} strokeLinejoin="round" /></g>;
    case 'gaucho':
      return <g transform={`translate(0 ${-r * 0.82})`}><ellipse rx={r * 0.85} ry={r * 0.14} fill="#3b2a20" stroke={INK} strokeWidth={k} /><path d={`M${-r * 0.48} 0 L${-r * 0.42} ${-r * 0.34} L${r * 0.42} ${-r * 0.34} L${r * 0.48} 0Z`} fill="#3b2a20" stroke={INK} strokeWidth={k} strokeLinejoin="round" /></g>;
    case 'tulip':
      return <g transform={`translate(${r * 0.1} ${-r * 0.95})`}><path d={`M0 ${r * 0.1} L0 ${-r * 0.06}`} stroke="#2e8b3a" strokeWidth={k * 1.5} /><path d={`M${-r * 0.13} ${-r * 0.04} L${-r * 0.15} ${-r * 0.28} L${-r * 0.05} ${-r * 0.17} L0 ${-r * 0.3} L${r * 0.05} ${-r * 0.17} L${r * 0.15} ${-r * 0.28} L${r * 0.13} ${-r * 0.04} Q0 ${r * 0.04} ${-r * 0.13} ${-r * 0.04}Z`} fill="#f07a1a" stroke={INK} strokeWidth={k * 0.8} strokeLinejoin="round" /></g>;
    case 'flower':
      return <g transform={`translate(${-r * 0.45} ${-r * 0.72})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.09} cy={Math.sin((a * Math.PI) / 180) * r * 0.09} r={r * 0.08} fill="#f39c36" stroke="#c4741a" strokeWidth={k * 0.4} />)}<circle r={r * 0.05} fill="#f7d046" /></g>;
    case 'scarf':
      return <g><path d={`M${-r * 0.7} ${r * 0.6} Q0 ${r * 0.95} ${r * 0.7} ${r * 0.6} L${r * 0.62} ${r * 0.78} Q0 ${r * 1.08} ${-r * 0.62} ${r * 0.78}Z`} fill="#c8102e" stroke={INK} strokeWidth={k * 0.8} /><path d={`M${r * 0.3} ${r * 0.85} l${r * 0.08} ${r * 0.35} l${r * 0.16} ${-r * 0.03} l${-r * 0.02} ${-r * 0.36}`} fill="#c8102e" stroke={INK} strokeWidth={k * 0.8} strokeLinejoin="round" /></g>;
    case 'party':
      return <g transform={`translate(${r * 0.28} ${-r * 0.86}) rotate(18)`}><path d={`M${-r * 0.24} ${r * 0.1} L0 ${-r * 0.48} L${r * 0.24} ${r * 0.1}Z`} fill="#ee4b4b" stroke={INK} strokeWidth={k * 0.8} strokeLinejoin="round" /><path d={`M${-r * 0.12} ${-r * 0.14} L${r * 0.1} ${-r * 0.08} M${-r * 0.19} ${0} L${r * 0.18} ${r * 0.06}`} stroke="#fff" strokeWidth={k * 1.3} /><circle cy={-r * 0.5} r={r * 0.06} fill="#f6c42a" stroke={INK} strokeWidth={k * 0.5} /></g>;
    default:
      return null;
  }
};
