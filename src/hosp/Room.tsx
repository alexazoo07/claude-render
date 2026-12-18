import React from 'react';
import {staticFile} from 'remotion';

// la habitacion 12. todo en coords 1920x1080 igual q la ref
const INK = '#1d1d29';
const F = 'Lilita';

type R = {f: number; tmin: number; night: number; closed: number; sill: string[]; castTxt: number; rain?: boolean; party?: number};

const hhmm = (m: number) => {
  const h = Math.floor(m / 60) % 24, mm = Math.floor(m % 60);
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
};

export const Room: React.FC<R> = ({f, tmin, night, closed, sill, castTxt, rain = true}) => {
  const hA = ((tmin / 60) % 12) * 30, mA = (tmin % 60) * 6;
  // lineas de lluvia
  const drops = rain ? Array.from({length: 26}, (_, i) => {
    const x = 50 + ((i * 137) % 340), sp = 9 + (i % 5);
    const y = 140 + ((f * sp + i * 53) % 330);
    return <line key={i} x1={x} y1={y} x2={x - 4} y2={y + 26} stroke="#dfe7ee" strokeWidth={2} opacity={0.55} />;
  }) : null;
  const day = 1 - night;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#a7cbc2" />
          <stop offset="1" stopColor="#b5d8cf" />
        </linearGradient>
        <linearGradient id="flr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d2cabc" />
          <stop offset="1" stopColor="#bfb6a8" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6c9" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff6c9" stopOpacity="0" />
        </radialGradient>
        <clipPath id="win"><rect x={45} y={140} width={345} height={333} /></clipPath>
      </defs>
      {/* pared */}
      <rect width={1920} height={745} fill="url(#wall)" />
      <rect y={592} width={1920} height={150} fill="#6ea495" />
      <rect y={583} width={1920} height={12} fill="#dbece7" stroke="#8fb5ab" strokeWidth={2} />
      {/* suelo baldosas en perspectiva */}
      <rect y={740} width={1920} height={340} fill="url(#flr)" />
      {[0, 1, 2, 3].map((i) => <line key={i} x1={0} y1={740 + [0, 50, 135, 240][i]} x2={1920} y2={740 + [0, 50, 135, 240][i]} stroke="#b1a899" strokeWidth={3} />)}
      {Array.from({length: 15}, (_, i) => { const x = -200 + i * 170; const vx = 960 + (x - 960) * 1.9; return <line key={i} x1={x} y1={740} x2={vx} y2={1080} stroke="#b1a899" strokeWidth={3} />; })}
      {/* ventana */}
      <g>
        <rect x={30} y={125} width={375} height={365} fill={INK} rx={6} />
        <g clipPath="url(#win)">
          <rect x={45} y={140} width={345} height={333} fill={day > 0.5 ? '#8f9aa3' : '#1f2a44'} />
          <rect x={45} y={140} width={345} height={333} fill="#1f2a44" opacity={night} />
          {/* edificios */}
          {[[50, 270, 70], [105, 215, 55], [160, 250, 90], [250, 235, 60], [310, 280, 80], [200, 300, 50]].map(([x, y, w], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={480 - y} fill={night > 0.5 ? '#151d33' : '#6b7681'} />
              {Array.from({length: 12}, (_, j) => <rect key={j} x={x + 8 + (j % 3) * (w / 3.4)} y={y + 14 + Math.floor(j / 3) * 34} width={9} height={11} fill={night > 0.5 ? ((i * 7 + j * 3) % 4 ? '#f4c95d' : '#26304c') : '#7d8892'} />)}
            </g>
          ))}
          {drops}
          <circle cx={235} cy={195} r={14} fill="#f4d35e" opacity={night * 0.9} />
        </g>
        <rect x={213} y={140} width={10} height={333} fill="#e9eef0" />
        <rect x={45} y={298} width={345} height={10} fill="#e9eef0" />
        <rect x={15} y={474} width={392} height={22} fill="#eef3f1" stroke={INK} strokeWidth={4} rx={4} />
        {/* tarjetas en el alfeizar */}
        {sill.map((c, i) => {
          const row = i < 7 ? 1 : 0; const col = i < 7 ? i : i - 7;
          const x = 30 + col * 50, y = row ? 432 : 380;
          return (
            <g key={c + i} transform={`translate(${x} ${y})`}>
              <rect width={40} height={48} fill="#fbf8f1" stroke="#9a948a" strokeWidth={2} rx={2} />
              <image href={staticFile(`flags/${c}.svg`)} x={6} y={6} width={28} height={20} preserveAspectRatio="none" />
              <line x1={7} y1={33} x2={33} y2={33} stroke="#bdb6aa" strokeWidth={2} /><line x1={7} y1={40} x2={27} y2={40} stroke="#bdb6aa" strokeWidth={2} />
            </g>
          );
        })}
      </g>
      {/* monitor */}
      <g>
        <line x1={490} y1={283} x2={502} y2={440} stroke="#4a4f5c" strokeWidth={4} />
        <rect x={392} y={172} width={198} height={111} rx={8} fill="#2a3036" stroke={INK} strokeWidth={5} />
        <rect x={400} y={180} width={182} height={95} rx={4} fill="#13201e" />
        <path d={ecg(f)} stroke="#38c793" strokeWidth={3} fill="none" />
        <text x={548} y={203} fontFamily={F} fontSize={19} fill="#38c793">78</text>
        <circle cx={414} cy={194} r={4} fill="#c0392b" opacity={(f % 60) < 30 ? 1 : 0.3} />
      </g>
      {/* reloj */}
      <g transform="translate(690 240)">
        <circle r={62} fill="#fff" stroke={INK} strokeWidth={7} />
        {Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-50} x2={0} y2={-43} stroke={INK} strokeWidth={3} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${hA})`} />
        <line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={4} strokeLinecap="round" transform={`rotate(${mA})`} />
        <line x1={0} y1={8} x2={0} y2={-48} stroke="#e0312b" strokeWidth={2} transform={`rotate(${(f * 6) % 360})`} />
        <circle r={5} fill={INK} />
      </g>
      <rect x={768} y={218} width={156} height={46} rx={8} fill="#1e2533" />
      <text x={846} y={252} fontFamily={F} fontSize={31} fill="#5fd3b5" textAnchor="middle">{hhmm(tmin)}</text>
      {/* barra cortina + gotero */}
      <path d="M760 299 L1035 299 M920 299 L920 410" stroke="#8d97a6" strokeWidth={6} fill="none" />
      <line x1={1040} y1={250} x2={1040} y2={790} stroke="#8d97a6" strokeWidth={6} />
      <line x1={1000} y1={790} x2={1080} y2={790} stroke="#8d97a6" strokeWidth={6} />
      <rect x={1013} y={176} width={54} height={74} rx={12} fill="#dcecf6" stroke={INK} strokeWidth={4} />
      <rect x={1018} y={208} width={44} height={38} rx={8} fill="#9ccbe8" />
      <path d="M1040 250 Q1030 360 950 450 Q870 520 790 520" stroke="#9fb3c8" strokeWidth={2} fill="none" />
      {/* cartel de visitas / CERRADO */}
      <g>
        <rect x={1180} y={170} width={270} height={92} rx={8} fill="#fff" stroke={INK} strokeWidth={5} />
        <g opacity={1 - closed}>
          <text x={1315} y={208} fontFamily="Rubik" fontWeight={800} fontSize={22} fill={INK} textAnchor="middle">HORARIO DE VISITAS</text>
          <text x={1315} y={245} fontFamily={F} fontSize={30} fill="#d92b2b" textAnchor="middle">14:00 - 20:00</text>
        </g>
        {closed > 0 && (
          <g transform={`translate(1315 216) rotate(-8) scale(${1 + (1 - closed) * 0.6})`} opacity={closed}>
            <rect x={-118} y={-38} width={236} height={76} rx={6} fill="#fbeaea" stroke="#d63031" strokeWidth={6} />
            <text y={17} fontFamily={F} fontSize={50} fill="#d63031" textAnchor="middle" letterSpacing={2}>CERRADO</text>
          </g>
        )}
      </g>
      {/* puerta */}
      <rect x={1485} y={155} width={312} height={603} fill="#f2ece2" stroke={INK} strokeWidth={5} />
      <rect x={1500} y={170} width={282} height={573} fill="#c9d3dc" stroke={INK} strokeWidth={5} />
      <rect x={1560} y={230} width={160} height={150} rx={6} fill="#9fc0d3" stroke={INK} strokeWidth={4} />
      <text x={1640} y={432} fontFamily={F} fontSize={36} fill={INK} textAnchor="middle">12</text>
      <circle cx={1740} cy={470} r={12} fill="#a9b2bb" stroke={INK} strokeWidth={3} />
      {/* mesilla + lampara */}
      <g>
        <line x1={260} y1={590} x2={260} y2={640} stroke={INK} strokeWidth={4} />
        <path d="M245 550 L275 550 L282 590 L238 590Z" fill="#f6d77a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {night > 0 && <circle cx={260} cy={590} r={260} fill="url(#glow)" opacity={night} />}
        <rect x={110} y={640} width={220} height={200} rx={10} fill="#ece3d3" stroke={INK} strokeWidth={5} />
        <rect x={130} y={710} width={180} height={50} rx={6} fill="#e5dbc9" stroke={INK} strokeWidth={4} />
        <rect x={130} y={770} width={180} height={50} rx={6} fill="#e5dbc9" stroke={INK} strokeWidth={4} />
      </g>
      {/* cama */}
      <g>
        <rect x={360} y={470} width={20} height={300} rx={8} fill="#9aa3b5" stroke={INK} strokeWidth={3} />
        <rect x={990} y={550} width={20} height={220} rx={8} fill="#9aa3b5" stroke={INK} strokeWidth={3} />
        <rect x={370} y={620} width={225} height={70} rx={14} fill="#f4f2ee" stroke={INK} strokeWidth={4} />
        <path d="M590 610 Q800 595 1008 606 L1008 688 L590 688Z" fill="#ef6f79" stroke={INK} strokeWidth={4} />
        <path d="M612 622 Q800 610 1000 619" stroke="#f8a3a9" strokeWidth={5} fill="none" strokeLinecap="round" />
        <rect x={370} y={690} width={640} height={26} fill="#9aa3b5" stroke={INK} strokeWidth={3} />
        <circle cx={420} cy={776} r={15} fill="#4a4f5c" stroke={INK} strokeWidth={3} />
        <circle cx={960} cy={776} r={15} fill="#4a4f5c" stroke={INK} strokeWidth={3} />
      </g>
      {/* silla visitante */}
      <g>
        <rect x={1080} y={560} width={180} height={150} rx={14} fill="#55697f" stroke={INK} strokeWidth={5} />
        <rect x={1120} y={596} width={100} height={34} rx={6} fill="#fff" stroke={INK} strokeWidth={3} />
        <text x={1170} y={621} fontFamily="Rubik" fontWeight={800} fontSize={17} fill={INK} textAnchor="middle">VISITA</text>
        <rect x={1068} y={700} width={204} height={42} rx={10} fill="#4b5d72" stroke={INK} strokeWidth={5} />
        <line x1={1092} y1={742} x2={1092} y2={820} stroke={INK} strokeWidth={8} />
        <line x1={1248} y1={742} x2={1248} y2={820} stroke={INK} strokeWidth={8} />
      </g>
    </svg>
  );
};

// pierna escayolada colgando, va encima de la bola
export const Cast: React.FC<{txt: number}> = ({txt}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
    <path d="M920 410 L905 470" stroke="#9fb3c8" strokeWidth={3} />
    <g transform="translate(885 520) rotate(-42)">
      <rect x={-125} y={-38} width={250} height={76} rx={38} fill="#f7f5f0" stroke={INK} strokeWidth={5} />
      {[-70, -30, 10, 50].map((x) => <path key={x} d={`M${x} -36 q12 36 0 72`} stroke="#d7d2c7" strokeWidth={3} fill="none" />)}
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={128 + i * 2} cy={-26 + i * 15} r={9} fill="#f7f5f0" stroke={INK} strokeWidth={3} />)}
      {txt > 0 && <text x={-10} y={13} fontFamily={F} fontSize={34} fill="#d63031" textAnchor="middle" opacity={txt}>¡MEJÓRATE!</text>}
    </g>
  </svg>
);

const ecg = (f: number) => {
  // linea del ecg q se mueve
  const pts: string[] = [];
  const ph = (f * 3) % 182;
  for (let x = 0; x <= 182; x += 2) {
    const u = (x + ph) % 91;
    let y = 228;
    if (u > 40 && u < 44) y = 228 - (u - 40) * 6;
    else if (u >= 44 && u < 48) y = 204 + (u - 44) * 12;
    else if (u >= 48 && u < 52) y = 252 - (u - 48) * 6;
    pts.push(`${x === 0 ? 'M' : 'L'}${400 + x} ${y}`);
  }
  return pts.join(' ');
};
