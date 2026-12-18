import React from 'react';
import {staticFile} from 'remotion';
import {Ball} from './Ball';
import {ease} from './Ui';
import M from './maps.json';

const INK = '#3a2e24';
const D = '#1d1d29';
const LIL = 'Lilita';

// fondo pergamino + barra de abajo, como las escenas STORY de la ref
export const Paper: React.FC<{title: string; tag: string; children?: React.ReactNode; f: number; bg?: string}> = ({title, tag, children, f, bg}) => (
  <div style={{position: 'absolute', inset: 0, background: bg || 'radial-gradient(ellipse at 50% 40%, #f3e6cf 0%, #ead9bb 70%, #e1cda9 100%)', overflow: 'hidden'}}>
    {[[300, 520, 230], [1500, 300, 260], [900, 820, 200], [1700, 800, 180], [120, 160, 150], [1150, 140, 120]].map(([x, y, r], i) => (
      <div key={i} style={{position: 'absolute', left: x - r + Math.sin(f / 90 + i) * 12, top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: 'rgba(214,190,150,0.22)'}} />
    ))}
    {children}
    <div style={{position: 'absolute', left: 0, top: 1006, width: 1920, height: 74, background: '#4a3829'}} />
    <div style={{position: 'absolute', left: 40, top: 1020, fontFamily: 'Rubik', fontWeight: 800, fontSize: 34, color: '#efe2c8', letterSpacing: 1.5}}>{title}</div>
    <div style={{position: 'absolute', right: 42, top: 1022, fontFamily: 'Rubik', fontWeight: 800, fontSize: 29, color: '#f2c14e', letterSpacing: 1.2}}>{tag}</div>
  </div>
);

// etiqueta amarilla gorda tipo "COLOURS SWAPPED!"
export const Big: React.FC<{t: string; x: number; y: number; k: number; rot?: number; s?: number; col?: string}> = ({t, x, y, k, rot = -4, s = 64, col = '#f6c445'}) => {
  const e = ease(k * 1.6);
  if (k <= 0) return null;
  const sc = 0.4 + e * 0.6 + Math.sin(Math.min(1, k * 1.6) * Math.PI) * 0.15;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: e, fontFamily: LIL, fontSize: s, color: col, whiteSpace: 'nowrap',
      WebkitTextStroke: `${s * 0.11}px ${INK}`, paintOrder: 'stroke fill', textShadow: `0 ${s * 0.07}px 0 ${INK}`, letterSpacing: 1}}>{t}</div>
  );
};

const Bob: React.FC<{c: string; x: number; y: number; r?: number; f: number; acc?: string | null; mood?: any; talk?: number; k?: number}> = ({c, x, y, r = 110, f, acc, mood = 'happy', talk = 0, k = 1}) => {
  const e = ease(k * 2);
  return (
    <div style={{position: 'absolute', left: x, top: y + (1 - e) * 300 - Math.abs(Math.sin(f / 9)) * talk * 14 + Math.sin(f / 22) * 4, transform: `scale(${1 + talk * 0.03 * Math.sin(f / 4)}, ${1 - talk * 0.03 * Math.sin(f / 4)})`}}>
      <Ball c={c} r={r} mood={mood} acc={acc} t={f} />
    </div>
  );
};

const at = (p: number, a: number) => Math.max(0, (p - a) / 0.25);
const flag = (c: string) => staticFile(`flags/${c}.svg`);
const line = (x1: number, y1: number, x2: number, y2: number, k: number, w = 6, col = INK, dash?: string) => (
  <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * Math.min(1, k)} y2={y1 + (y2 - y1) * Math.min(1, k)} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
);

// ---------------- las escenas ----------------
type SP = {p: number; f: number; talk: number};

export const S_cruz: React.FC<SP> = ({p, f}) => (
  <Paper title="LA CRUZ ROJA" tag="GINEBRA · 1863" f={f}>
    <div style={{position: 'absolute', left: 290, top: 280, width: 436, height: 436, background: '#fff', border: `7px solid ${INK}`, borderRadius: 22, transform: `scale(${ease(at(p, 0) * 1.5)})`}}>
      <div style={{position: 'absolute', left: 175, top: 70, width: 86, height: 282, background: '#e4321b'}} />
      <div style={{position: 'absolute', left: 70, top: 175, width: 282, height: 86, background: '#e4321b'}} />
    </div>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      {line(765, 497, 920, 497, at(p, 0.3) * 1.5, 7)}
      {at(p, 0.3) > 0.6 && <path d="M895 472 L925 497 L895 522" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      <g opacity={ease(at(p, 0.35) * 2)}>
        <path d="M980 755 L1262 377 L1545 755Z" fill="#f2e7d4" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M1200 755 L1262 605 L1325 755Z" fill="#cdbfa8" stroke={INK} strokeWidth={4} />
        <rect x={1218} y={496} width={88} height={86} fill="#fff" stroke={INK} strokeWidth={4} />
        <rect x={1252} y={507} width={20} height={64} fill="#e4321b" /><rect x={1229} y={529} width={66} height={20} fill="#e4321b" />
        <text x={1262} y={830} fontFamily="Rubik" fontWeight={800} fontSize={44} fill={INK} textAnchor="middle">GINEBRA</text>
      </g>
    </svg>
    <Big t="¡COLORES AL REVÉS!" x={960} y={880} k={at(p, 0.62)} />
    <Bob c="ch" x={1640} y={840} f={f} acc="nurse" k={at(p, 0) * 2} />
  </Paper>
);

export const S_coria: React.FC<SP> = ({p, f}) => (
  <Paper title="LA EMBAJADA SAMURÁI" tag="CORIA DEL RÍO · 1614" f={f}>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      {/* rio */}
      <path d="M0 720 Q480 680 960 720 T1920 710 L1920 1006 L0 1006Z" fill="#a9c7d4" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${200 + i * 520 + (f % 120)} ${800 + i * 40} q30 -14 60 0 t60 0`} stroke="#e9f2f5" strokeWidth={5} fill="none" strokeLinecap="round" />)}
      {/* galeon */}
      <g transform={`translate(${-300 + ease(at(p, 0) * 1.3) * 760} ${640 + Math.sin(f / 20) * 6})`}>
        <path d="M-200 60 L200 60 L160 140 L-160 140Z" fill="#8a5a3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <line x1={0} y1={60} x2={0} y2={-230} stroke={INK} strokeWidth={8} />
        <line x1={-110} y1={60} x2={-110} y2={-120} stroke={INK} strokeWidth={6} />
        <path d="M10 -210 Q120 -140 10 -60Z" fill="#fbf6ea" stroke={INK} strokeWidth={5} />
        <path d="M-100 -110 Q-20 -60 -100 -10Z" fill="#fbf6ea" stroke={INK} strokeWidth={5} />
        <rect x={6} y={-240} width={70} height={46} fill="#fff" stroke={INK} strokeWidth={3} />
        <circle cx={41} cy={-217} r={13} fill="#bc002d" />
      </g>
      {/* cartel pueblo */}
      <g opacity={ease(at(p, 0.25) * 2)} transform="translate(1300 420)">
        <line x1={0} y1={0} x2={0} y2={300} stroke={INK} strokeWidth={10} />
        <rect x={-210} y={-70} width={420} height={110} rx={10} fill="#fbf6ea" stroke={INK} strokeWidth={6} />
        <text y={4} fontFamily="Rubik" fontWeight={800} fontSize={46} fill={INK} textAnchor="middle">CORIA DEL RÍO</text>
      </g>
    </svg>
    <Big t="APELLIDO: JAPÓN" x={1240} y={300} k={at(p, 0.55)} rot={-5} s={70} />
    <Bob c="jp" x={1690} y={860} f={f} acc="headband" k={at(p, 0.1) * 2} />
  </Paper>
);

export const S_mundial: React.FC<SP> = ({p, f}) => {
  const k = at(p, 0.2);
  const bx = 600 + ease(k * 1.4) * 720, by = 690 - Math.sin(Math.min(1, k * 1.4) * Math.PI) * 220;
  return (
    <Paper title="LA FINAL DEL MUNDIAL" tag="JOHANNESBURGO · 2010" f={f}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={160} y={560} width={1600} height={400} fill="#8cc07a" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={160 + i * 200} y={560} width={100} height={400} fill="#7db36b" />)}
        <line x1={960} y1={560} x2={960} y2={960} stroke="#eef6e8" strokeWidth={6} />
        <circle cx={960} cy={760} r={90} stroke="#eef6e8" strokeWidth={6} fill="none" />
        {/* porteria */}
        <rect x={1380} y={520} width={220} height={200} fill="rgba(255,255,255,0.35)" stroke="#fff" strokeWidth={10} />
        {Array.from({length: 7}, (_, i) => <line key={i} x1={1380 + i * 36} y1={520} x2={1380 + i * 36} y2={720} stroke="#fff" strokeWidth={2} />)}
        <circle cx={bx} cy={by} r={26} fill="#fff" stroke={D} strokeWidth={5} />
        <path d={`M${bx - 10} ${by - 8} l10 -8 l10 8 l-4 12 h-12z`} fill={D} />
      </svg>
      <Big t="MINUTO 116" x={760} y={330} k={at(p, 0.3)} s={90} />
      <Big t="¡GOOOL!" x={1490} y={420} k={at(p, 0.5)} rot={6} s={72} col="#ffffff" />
      {/* trofeo */}
      <div style={{position: 'absolute', left: 230, top: 250, opacity: ease(at(p, 0.65) * 2), transform: `scale(${0.6 + ease(at(p, 0.65) * 2) * 0.4})`}}>
        <svg width={200} height={260}><path d="M100 10 C40 10 50 120 80 150 L70 200 L130 200 L120 150 C150 120 160 10 100 10Z" fill="#f2c94c" stroke={INK} strokeWidth={6} /><rect x={50} y={200} width={100} height={40} rx={6} fill="#3f8f4f" stroke={INK} strokeWidth={6} /></svg>
      </div>
      <Bob c="es" x={1700} y={850} f={f} k={at(p, 0) * 2} />
      <Bob c="nl" x={260} y={880} r={80} f={f} mood="sad" acc="tulip" k={at(p, 0.1) * 2} />
    </Paper>
  );
};

export const S_idioma: React.FC<SP> = ({p, f}) => {
  const k1 = ease(at(p, 0.1) * 1.3), k2 = ease(at(p, 0.45) * 1.3);
  return (
    <Paper title="EL ESPAÑOL EN EL MUNDO" tag="HOY" f={f}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={300} y1={900} x2={1500} y2={900} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <rect x={430} y={900 - 560 * k1} width={300} height={560 * k1} rx={14} fill="#3f8f4f" stroke={INK} strokeWidth={6} />
        <rect x={980} y={900 - 210 * k2} width={300} height={210 * k2} rx={14} fill="#d9a43a" stroke={INK} strokeWidth={6} />
        <text x={580} y={900 - 560 * k1 - 30} fontFamily={LIL} fontSize={68} fill={INK} textAnchor="middle" opacity={k1}>130 M</text>
        <text x={1130} y={900 - 210 * k2 - 30} fontFamily={LIL} fontSize={68} fill={INK} textAnchor="middle" opacity={k2}>49 M</text>
        <image href={flag('mx')} x={520} y={920} width={120} height={80} opacity={k1} />
        <image href={flag('es')} x={1070} y={920} width={120} height={80} opacity={k2} />
      </svg>
      <Big t="Nº1 EN HISPANOHABLANTES" x={1170} y={300} k={at(p, 0.6)} s={62} />
      <Bob c="mx" x={1680} y={830} f={f} acc="sombrero" k={at(p, 0) * 2} />
    </Paper>
  );
};

export const S_dolar: React.FC<SP> = ({p, f}) => {
  const k = ease(at(p, 0) * 1.5);
  return (
    <Paper title="EL DÓLAR ESPAÑOL" tag="EE. UU. · HASTA 1857" f={f}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`translate(560 540) rotate(${(1 - k) * -180}) scale(${k})`}>
          <circle r={230} fill="#cfd3d6" stroke={INK} strokeWidth={8} />
          <circle r={195} fill="none" stroke="#9aa1a6" strokeWidth={6} strokeDasharray="4 10" />
          <text y={-40} fontFamily={LIL} fontSize={80} fill="#5d646a" textAnchor="middle">8</text>
          <text y={40} fontFamily={LIL} fontSize={58} fill="#5d646a" textAnchor="middle">REALES</text>
          <text y={110} fontFamily="Rubik" fontWeight={800} fontSize={28} fill="#5d646a" textAnchor="middle">HISPAN · REX</text>
        </g>
        {line(840, 540, 1040, 540, at(p, 0.3) * 1.5, 8)}
        {at(p, 0.3) > 0.6 && <path d="M1010 510 L1045 540 L1010 570" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        <g opacity={ease(at(p, 0.4) * 2)} transform="translate(1300 540)">
          <rect x={-180} y={-110} width={360} height={220} rx={14} fill="#cfe3c4" stroke={INK} strokeWidth={8} />
          <text y={50} fontFamily={LIL} fontSize={150} fill="#3f7a3a" textAnchor="middle">$</text>
        </g>
      </svg>
      <Big t="MONEDA LEGAL HASTA 1857" x={960} y={230} k={at(p, 0.6)} s={64} />
      <Bob c="us" x={1680} y={860} f={f} acc="cap" k={at(p, 0.05) * 2} />
    </Paper>
  );
};

const MapG: React.FC<{m: any; fills: Record<string, string>; def?: string}> = ({m, fills, def = '#e9dcc0'}) => (
  <>{Object.entries(m.paths).map(([n, d]) => <path key={n} d={d as string} fill={fills[n] || def} stroke={INK} strokeWidth={fills[n] ? 5 : 3} strokeLinejoin="round" opacity={fills[n] ? 1 : 0.7} />)}</>
);

export const S_benidorm: React.FC<SP> = ({p, f}) => {
  const m = (M as any).uk; const [lx, ly] = m.pts.lon, [bx, by] = m.pts.ben;
  const k = ease(at(p, 0.15) * 1.2);
  const qx = (lx + bx) / 2 + 260, qy = (ly + by) / 2;
  const t = k, px = (1 - t) * (1 - t) * lx + 2 * (1 - t) * t * qx + t * t * bx, py = (1 - t) * (1 - t) * ly + 2 * (1 - t) * t * qy + t * t * by;
  return (
    <Paper title="BENIDORM" tag="CADA AÑO" f={f}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <MapG m={m} fills={{'United Kingdom': '#d8c39a', Spain: '#e8c27a'}} />
        <path d={`M${lx} ${ly} Q${qx} ${qy} ${bx} ${by}`} stroke="#c0392b" strokeWidth={5} fill="none" strokeDasharray="14 12" opacity={k > 0 ? 1 : 0} pathLength={1} style={{strokeDasharray: `${k} 1`}} />
        <circle cx={lx} cy={ly} r={11} fill="#c0392b" stroke={INK} strokeWidth={3} />
        <circle cx={bx} cy={by} r={11} fill="#c0392b" stroke={INK} strokeWidth={3} />
        <text x={lx - 20} y={ly - 22} fontFamily="Rubik" fontWeight={800} fontSize={32} fill={INK} textAnchor="end">LONDRES</text>
        <text x={bx + 22} y={by + 12} fontFamily="Rubik" fontWeight={800} fontSize={32} fill={INK}>BENIDORM</text>
        {k > 0 && k < 1 && <text x={px} y={py + 12} fontSize={40} textAnchor="middle">✈</text>}
        <g transform={`translate(${bx + 60} ${by + 70})`} opacity={ease(at(p, 0.5) * 2)}><circle r={34} fill="#f6c445" stroke={INK} strokeWidth={4} />{Array.from({length: 8}, (_, i) => <line key={i} x1={0} y1={-44} x2={0} y2={-58} stroke="#f6c445" strokeWidth={7} strokeLinecap="round" transform={`rotate(${i * 45 + f})`} />)}</g>
      </svg>
      <Big t="18.000.000+ / AÑO" x={1480} y={300} k={at(p, 0.45)} s={70} />
      <Bob c="gb" x={260} y={850} f={f} acc="sunhat" k={at(p, 0) * 2} />
    </Paper>
  );
};

export const S_ave: React.FC<SP> = ({p, f}) => {
  const k = ease(at(p, 0) * 1.2);
  const spd = Math.round(310 * ease(at(p, 0.1) * 1.4));
  return (
    <Paper title="ALTA VELOCIDAD" tag="MADRID – SEVILLA · 1992" f={f}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={0} y1={760} x2={1920} y2={760} stroke={INK} strokeWidth={8} />
        {Array.from({length: 24}, (_, i) => <rect key={i} x={((i * 90 - f * 14) % 2160 + 2160) % 2160 - 120} y={768} width={50} height={12} fill="#7a6650" />)}
        <g transform={`translate(${-900 + k * 1100} 0)`}>
          <path d="M100 740 L1100 740 Q1300 740 1360 680 Q1300 560 1100 560 L100 560Z" fill="#f7f7f5" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M100 690 L1180 690 Q1290 690 1335 660" stroke="#7b2d8c" strokeWidth={16} fill="none" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={170 + i * 115} y={590} width={78} height={50} rx={10} fill="#9fc0d3" stroke={INK} strokeWidth={4} />)}
          <path d="M1150 590 Q1260 595 1300 640 L1150 640Z" fill="#9fc0d3" stroke={INK} strokeWidth={4} />
          <text x={620} y={724} fontFamily={LIL} fontSize={40} fill="#7b2d8c" textAnchor="middle">AVE</text>
        </g>
        <g transform="translate(1560 290)" opacity={ease(at(p, 0.1) * 2)}>
          <circle r={110} fill="#fff" stroke={INK} strokeWidth={8} />
          <line x1={0} y1={0} x2={0} y2={-84} stroke="#d63031" strokeWidth={8} strokeLinecap="round" transform={`rotate(${-120 + (spd / 350) * 240})`} />
          <text y={58} fontFamily={LIL} fontSize={46} fill={INK} textAnchor="middle">{spd}</text>
          <text y={86} fontFamily="Rubik" fontWeight={800} fontSize={20} fill={INK} textAnchor="middle">km/h</text>
        </g>
      </svg>
      <Big t="CASI 4.000 KM · Nº1 EN EUROPA" x={760} y={330} k={at(p, 0.45)} s={62} />
      <Bob c="cn" x={1700} y={860} f={f} acc="hardhat" k={at(p, 0.6) * 2} />
    </Paper>
  );
};

export const S_napoles: React.FC<SP> = ({p, f}) => (
  <Paper title="EL BARRIO ESPAÑOL" tag="NÁPOLES · 1504 – 1707" f={f}>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      {/* vesubio */}
      <path d="M1100 700 L1380 330 L1440 360 L1500 330 L1800 700Z" fill="#b9a58a" stroke={INK} strokeWidth={6} strokeLinejoin="round" opacity={0.8} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const k = ease(at(p, 0.05 + i * 0.06) * 2.5);
        const h = [300, 380, 330, 420, 350, 300][i], x = 220 + i * 160, cols = ['#e7b07a', '#f0d08c', '#d98a6a', '#f2c99a', '#e3a36f', '#efd9a6'];
        return (
          <g key={i} transform={`translate(0 ${(1 - k) * 500})`}>
            <rect x={x} y={960 - h} width={150} height={h} fill={cols[i]} stroke={INK} strokeWidth={6} />
            {Array.from({length: Math.floor(h / 90)}, (_, j) => <rect key={j} x={x + 30} y={960 - h + 30 + j * 90} width={36} height={46} fill="#6b8fa6" stroke={INK} strokeWidth={4} />)}
            {Array.from({length: Math.floor(h / 90)}, (_, j) => <rect key={j} x={x + 86} y={960 - h + 30 + j * 90} width={36} height={46} fill="#6b8fa6" stroke={INK} strokeWidth={4} />)}
            {i % 2 === 0 && <path d={`M${x + 10} ${960 - h + 120} q65 30 130 0`} stroke="#fff" strokeWidth={4} fill="none" />}
          </g>
        );
      })}
    </svg>
    <Big t="QUARTIERI SPAGNOLI" x={640} y={330} k={at(p, 0.4)} s={70} />
    <Big t="200 AÑOS ESPAÑOLA" x={1450} y={790} k={at(p, 0.6)} s={56} rot={4} />
    <Bob c="it" x={1720} y={300} f={f} acc="chef" k={at(p, 0) * 2} />
  </Paper>
);

export const S_estrecho: React.FC<SP> = ({p, f}) => {
  const m = (M as any).estrecho; const [tx, ty] = m.pts.tar, [cx, cy] = m.pts.cir;
  const k = ease(at(p, 0.3) * 1.3);
  return (
    <Paper title="ESTRECHO DE GIBRALTAR" tag="EUROPA · ÁFRICA" f={f} bg="#a9c7d4">
      <svg width={1920} height={1006} style={{position: 'absolute', left: 0, top: 0}}>
        <MapG m={m} fills={{Spain: '#e8c27a', Morocco: '#d9a98a'}} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${300 + i * 420 + ((f * 0.6) % 80)} ${520 + (i % 2) * 40} q30 -14 60 0 t60 0`} stroke="#e9f2f5" strokeWidth={5} fill="none" strokeLinecap="round" />)}
        {line(tx, ty, cx, cy, k, 6, '#c0392b', '16 10')}
        <circle cx={tx} cy={ty} r={12} fill="#c0392b" stroke={INK} strokeWidth={4} />
        <circle cx={cx} cy={cy} r={12} fill="#c0392b" stroke={INK} strokeWidth={4} opacity={k > 0.95 ? 1 : 0} />
        <text x={480} y={230} fontFamily="Rubik" fontWeight={800} fontSize={48} fill={INK}>ESPAÑA</text>
        <text x={1260} y={870} fontFamily="Rubik" fontWeight={800} fontSize={48} fill={INK}>MARRUECOS</text>
      </svg>
      <Big t="14 KM" x={(tx + cx) / 2 + 170} y={(ty + cy) / 2 - 40} k={at(p, 0.55)} s={96} />
    </Paper>
  );
};

export const S_aceite: React.FC<SP> = ({p, f}) => {
  const k = ease(at(p, 0.35) * 1.4);
  return (
    <Paper title="ACEITE DE OLIVA" tag="Nº1 MUNDIAL" f={f}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        {/* rama */}
        <g opacity={ease(at(p, 0) * 2)}>
          <path d="M180 820 Q420 640 700 420" stroke="#6b4f2e" strokeWidth={14} fill="none" strokeLinecap="round" />
          {[[300, 720, -40], [400, 640, 30], [480, 590, -50], [560, 520, 25], [640, 470, -35]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={70} ry={22} fill="#7a9a4a" stroke={INK} strokeWidth={4} transform={`rotate(${r} ${x} ${y})`} />)}
          {[[360, 700], [470, 630], [600, 520]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y + 30} rx={22} ry={28} fill="#4b5a2a" stroke={INK} strokeWidth={4} />)}
        </g>
        {/* tarta / quesito del mundo */}
        <g transform="translate(1180 560)">
          <circle r={230} fill="#e9dcc0" stroke={INK} strokeWidth={7} />
          <path d={`M0 0 L0 -230 A230 230 0 ${k * 0.47 > 0.5 ? 1 : 0} 1 ${230 * Math.sin(k * 0.47 * 2 * Math.PI)} ${-230 * Math.cos(k * 0.47 * 2 * Math.PI)} Z`} fill="#9ab04a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <text x={110} y={20} fontFamily={LIL} fontSize={64} fill={INK} textAnchor="middle" opacity={k}>≈ 45%</text>
          <image href={flag('es')} x={60} y={50} width={90} height={60} opacity={k} />
        </g>
      </svg>
      <Big t="CASI LA MITAD DEL MUNDO" x={1180} y={230} k={at(p, 0.6)} s={62} />
      <Bob c="ar" x={1700} y={860} f={f} acc="gaucho" k={at(p, 0.1) * 2} />
    </Paper>
  );
};

export const S_filipinas: React.FC<SP> = ({p, f}) => (
  <Paper title="UN NOMBRE CON CORONA" tag="1543" f={f}>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform="translate(520 500)" opacity={ease(at(p, 0) * 2)}>
        <path d="M-170 80 L-200 -120 L-100 -20 L0 -160 L100 -20 L200 -120 L170 80Z" fill="#f2c94c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <rect x={-170} y={80} width={340} height={60} fill="#e0b23e" stroke={INK} strokeWidth={8} />
        {[-100, 0, 100].map((x) => <circle key={x} cx={x} cy={110} r={14} fill="#c0392b" />)}
        <text y={240} fontFamily={LIL} fontSize={72} fill={INK} textAnchor="middle">FELIPE II</text>
      </g>
      {line(780, 520, 1060, 520, at(p, 0.3) * 1.5, 8)}
      {at(p, 0.3) > 0.6 && <path d="M1030 490 L1065 520 L1030 550" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      <g opacity={ease(at(p, 0.4) * 2)}>
        {[[1250, 380, 60, 90], [1330, 520, 90, 60], [1240, 640, 50, 40], [1420, 700, 70, 110], [1500, 470, 40, 50], [1360, 860, 40, 30]].map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#e8c27a" stroke={INK} strokeWidth={6} transform={`rotate(${i * 25} ${x} ${y})`} />)}
      </g>
    </svg>
    <Big t="FILIPINAS" x={1360} y={250} k={at(p, 0.55)} s={84} />
    <Bob c="ph" x={1720} y={860} f={f} k={at(p, 0.1) * 2} />
  </Paper>
);

export const S_turismo: React.FC<SP> = ({p, f}) => {
  const k1 = ease(at(p, 0.05) * 1.5), k2 = ease(at(p, 0.35) * 1.5);
  return (
    <Paper title="LOS PAÍSES MÁS VISITADOS" tag="RANKING MUNDIAL" f={f}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <rect x={760} y={900 - 380 * k1} width={400} height={380 * k1} fill="#f2c94c" stroke={INK} strokeWidth={7} />
        <rect x={360} y={900 - 260 * k2} width={400} height={260 * k2} fill="#d0d5da" stroke={INK} strokeWidth={7} />
        <rect x={1160} y={900 - 170 * k2} width={400} height={170 * k2} fill="#d79a62" stroke={INK} strokeWidth={7} opacity={0.5} />
        <text x={960} y={880} fontFamily={LIL} fontSize={130} fill={INK} textAnchor="middle" opacity={k1}>1</text>
        <text x={560} y={880} fontFamily={LIL} fontSize={110} fill={INK} textAnchor="middle" opacity={k2}>2</text>
      </svg>
      <div style={{position: 'absolute', left: 960, top: 900 - 380 * k1 - 95}}><Ball c="fr" r={90} mood="smug" acc="beret" /></div>
      <div style={{position: 'absolute', left: 560, top: 900 - 260 * k2 - 95, opacity: k2}}><Ball c="es" r={90} mood="annoy" /></div>
      <Big t="FRANCIA Nº1 · ESPAÑA Nº2" x={960} y={260} k={at(p, 0.55)} s={66} />
    </Paper>
  );
};

export const S_europa: React.FC<SP> = ({p, f}) => (
  <Paper title="ESPAÑA ENTRA EN EUROPA" tag="1 DE ENERO · 1986" f={f}>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <rect x={420} y={620} width={1080} height={30} fill="#8a5a3c" stroke={INK} strokeWidth={6} />
      <rect x={480} y={650} width={24} height={250} fill="#8a5a3c" stroke={INK} strokeWidth={5} />
      <rect x={1416} y={650} width={24} height={250} fill="#8a5a3c" stroke={INK} strokeWidth={5} />
      <g transform={`translate(960 ${560}) rotate(-3)`} opacity={ease(at(p, 0.15) * 2)}>
        <rect x={-230} y={-60} width={460} height={110} fill="#fbf6ea" stroke={INK} strokeWidth={5} />
        <text y={-4} fontFamily="Rubik" fontWeight={800} fontSize={32} fill={INK} textAnchor="middle">TRATADO DE ADHESIÓN</text>
        <text y={34} fontFamily="Rubik" fontWeight={600} fontSize={22} fill={INK} textAnchor="middle">COMUNIDAD EUROPEA</text>
      </g>
      {[['es', 640], ['pt', 1280]].map(([c, x], i) => {
        const k = ease(at(p, 0.3 + i * 0.12) * 2);
        return (
          <g key={c} transform={`translate(${x} 0)`} opacity={k}>
            <line x1={0} y1={620} x2={0} y2={620 - 400 * k} stroke={INK} strokeWidth={8} />
            <image href={flag(c as string)} x={6} y={620 - 400 * k} width={150} height={100} />
          </g>
        );
      })}
      <g transform="translate(960 230)" opacity={ease(at(p, 0) * 2)}>
        <rect x={-140} y={-90} width={280} height={180} fill="#003399" stroke={INK} strokeWidth={6} />
        {Array.from({length: 12}, (_, i) => <text key={i} x={Math.cos((i / 12) * 2 * Math.PI) * 60} y={Math.sin((i / 12) * 2 * Math.PI) * 60 + 9} fontSize={26} fill="#ffcc00" textAnchor="middle">★</text>)}
      </g>
    </svg>
    <Big t="¡EL MISMO DÍA!" x={1500} y={420} k={at(p, 0.6)} s={70} />
    <Bob c="de" x={260} y={860} f={f} k={at(p, 0) * 2} />
  </Paper>
);

export const S_euro: React.FC<SP> = ({p, f}) => (
  <Paper title="EUROCOPAS" tag="RÉCORD" f={f}>
    <div style={{position: 'absolute', left: 720, top: 220, transform: `scale(${ease(at(p, 0) * 1.6)})`}}>
      <svg width={480} height={600}>
        <path d="M120 40 L360 40 L340 260 Q240 360 140 260Z" fill="#cfd6dc" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M120 70 Q30 90 70 170 Q100 220 150 230" stroke={INK} strokeWidth={8} fill="none" />
        <path d="M360 70 Q450 90 410 170 Q380 220 330 230" stroke={INK} strokeWidth={8} fill="none" />
        <rect x={210} y={320} width={60} height={110} fill="#cfd6dc" stroke={INK} strokeWidth={8} />
        <rect x={140} y={430} width={200} height={70} rx={10} fill="#5c6b78" stroke={INK} strokeWidth={8} />
        <text x={240} y={200} fontFamily={LIL} fontSize={110} fill={INK} textAnchor="middle">4×</text>
      </svg>
    </div>
    {['1964', '2008', '2012', '2024'].map((y, i) => <Big key={y} t={y} x={330 + (i % 2) * 1260} y={380 + Math.floor(i / 2) * 260} k={at(p, 0.2 + i * 0.1)} s={80} rot={i % 2 ? 5 : -5} />)}
    <Bob c="es" x={1700} y={860} f={f} mood="smug" k={at(p, 0) * 2} />
  </Paper>
);

export const S_iberia: React.FC<SP> = ({p, f}) => {
  const m = (M as any).iberia;
  const k = ease(at(p, 0) * 1.6);
  return (
    <Paper title="LA PENÍNSULA IBÉRICA" tag="UNA PENÍNSULA · DOS VECINOS" f={f}>
      <div style={{position: 'absolute', inset: 0, background: '#bcd3da', opacity: 0.6}} />
      <svg width={1920} height={1006} style={{position: 'absolute', left: 0, top: 0, opacity: k, transform: `scale(${0.92 + k * 0.08})`, transformOrigin: '960px 560px'}}>
        <MapG m={m} fills={{Spain: '#e8c27a', Portugal: '#d79a7e'}} />
        <text x={m.pts.mad[0]} y={m.pts.mad[1]} fontFamily="Rubik" fontWeight={800} fontSize={60} fill={INK} textAnchor="middle">ESPAÑA</text>
        <text x={m.pts.lis[0] + 60} y={m.pts.lis[1] - 90} fontFamily="Rubik" fontWeight={800} fontSize={42} fill={INK} textAnchor="middle" transform={`rotate(-80 ${m.pts.lis[0] + 60} ${m.pts.lis[1] - 90})`}>PORTUGAL</text>
      </svg>
      <div style={{position: 'absolute', left: 330, top: 260}}><Ball c="pt" r={85} mood="n" acc="scarf" /></div>
      <div style={{position: 'absolute', left: 1240, top: 300}}><Ball c="es" r={95} mood="sad" /></div>
      <Big t="SE ENTIENDEN CASI SIN TRADUCTOR" x={960} y={930} k={at(p, 0.55)} s={56} />
    </Paper>
  );
};

export const S_tortilla: React.FC<SP> = ({p, f}) => (
  <Paper title="LA TORTILLA DE PATATAS" tag="NAVARRA · 1817" f={f}>
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform="translate(620 600)" opacity={ease(at(p, 0) * 2)}>
        <ellipse rx={330} ry={110} cy={40} fill="#f4f2ee" stroke={INK} strokeWidth={7} />
        <ellipse rx={250} ry={80} cy={10} fill="#f2c25a" stroke={INK} strokeWidth={7} />
        <path d="M-250 10 Q-250 -60 0 -70 Q250 -60 250 10" fill="#f6d27a" stroke={INK} strokeWidth={7} />
        {[[-120, -20], [40, -40], [140, 0], [-40, 20]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={30} ry={14} fill="#d9a43a" opacity={0.7} />)}
        {[0, 1, 2].map((i) => <path key={i} d={`M${-80 + i * 80} -110 q-20 -40 0 -80 q20 -40 0 -80`} stroke="#bfb3a0" strokeWidth={6} fill="none" opacity={0.7} transform={`translate(0 ${-((f * 0.5) % 20)})`} />)}
      </g>
      <g transform="translate(1250 560)" opacity={ease(at(p, 0.5) * 2)}>
        <path d="M0 -130 Q-120 -40 -100 60 Q-60 140 0 140 Q60 140 100 60 Q120 -40 0 -130Z" fill="#e8d3f0" stroke={INK} strokeWidth={7} />
        <path d="M0 -130 L0 -190 M-10 -175 L-30 -200 M10 -175 L30 -200" stroke="#6f9a4a" strokeWidth={8} strokeLinecap="round" />
        <path d="M-50 -60 Q0 0 -40 100 M50 -60 Q0 0 40 100" stroke="#c9a6d6" strokeWidth={5} fill="none" />
      </g>
    </svg>
    <Big t="¿CON O SIN CEBOLLA?" x={1250} y={300} k={at(p, 0.6)} s={70} />
    <Bob c="pt" x={1700} y={860} f={f} acc="scarf" k={at(p, 0) * 2} />
  </Paper>
);

export const S_hermanos: React.FC<SP> = ({p, f}) => {
  const W = [['casa', 'casa'], ['amigo', 'amigo'], ['comer', 'comer'], ['hermano', 'irmão'], ['corazón', 'coração']];
  return (
    <Paper title="HERMANOS IBÉRICOS" tag="DEL MISMO LATÍN" f={f}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M900 1006 Q940 820 920 640 L1000 640 Q980 820 1020 1006Z" fill="#7a5233" stroke={INK} strokeWidth={6} />
        <path d="M760 1006 Q960 900 1160 1006Z" fill="#7a5233" stroke={INK} strokeWidth={6} />
        {[[960, 400, 330], [720, 470, 200], [1200, 470, 200], [820, 300, 170], [1100, 300, 170]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * ease(at(p, 0) * 1.6)} fill={i % 2 ? '#78a85a' : '#6c9c50'} stroke={INK} strokeWidth={6} />)}
      </svg>
      {W.map(([a, b], i) => {
        const k = ease(at(p, 0.15 + i * 0.1) * 2);
        const x = [960, 700, 1220, 780, 1140][i], y = [250, 380, 380, 520, 520][i];
        return <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, background: '#fbf6ea', border: `4px solid ${INK}`, borderRadius: 12, padding: '6px 16px', fontFamily: 'Rubik', fontWeight: 800, fontSize: 28, color: INK, whiteSpace: 'nowrap'}}>{a} · {b}</div>;
      })}
      <div style={{position: 'absolute', left: 520, top: 860}}><Ball c="es" r={95} mood="happy" /></div>
      <div style={{position: 'absolute', left: 1400, top: 860}}><Ball c="pt" r={95} mood="happy" acc="scarf" /></div>
    </Paper>
  );
};

export const STORIES: Record<string, React.FC<SP>> = {s_cruz: S_cruz, s_coria: S_coria, s_mundial: S_mundial, s_idioma: S_idioma, s_dolar: S_dolar, s_benidorm: S_benidorm,
  s_ave: S_ave, s_napoles: S_napoles, s_estrecho: S_estrecho, s_aceite: S_aceite, s_filipinas: S_filipinas, s_turismo: S_turismo, s_europa: S_europa,
  s_euro: S_euro, s_iberia: S_iberia, s_tortilla: S_tortilla, s_hermanos: S_hermanos};
