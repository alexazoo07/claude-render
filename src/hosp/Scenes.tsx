import React from 'react';
import {staticFile} from 'remotion';
import {Ball, Mood} from './Ball';
import {ease} from './Ui';

const INK = '#1d1d29';

// ---- calle de madrid lloviendo (flashback). st = fase 0..5, p = progreso de la frase
export const Street: React.FC<{f: number; st: number; p: number; talk: number}> = ({f, st, p, talk}) => {
  const crash = st >= 5;
  const spd = crash ? 0 : st === 4 ? 2.2 : 1;
  const off = crash ? 0 : f * 6 * spd;
  const office = st >= 3 ? ease((st === 3 ? p : 1) * 1.5) : 0;
  const bx = crash ? 1250 : st === 4 ? 700 + p * 450 : 700;
  const drops = Array.from({length: 70}, (_, i) => {
    const x = (i * 97) % 1920, sp = 14 + (i % 6) * 2, y = ((f * sp + i * 131) % 1150) - 60;
    return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="#e6ecf0" strokeWidth={2.5} opacity={0.5} />;
  });
  const cars = [0, 1, 2, 3, 4].map((i) => {
    const x = ((i * 520 - off * (0.6 + (i % 3) * 0.15)) % 2600 + 2600) % 2600 - 300;
    const col = ['#e9c46a', '#e07a5f', '#4f8a8b', '#e9a07a', '#3d5a6c'][i];
    return (
      <g key={i} transform={`translate(${x} ${i % 2 ? 610 : 690})`}>
        <rect x={0} y={-50} width={190} height={56} rx={16} fill={col} stroke={INK} strokeWidth={5} />
        <path d="M40 -50 L60 -90 L140 -90 L160 -50Z" fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={68} y={-82} width={30} height={26} fill="#bcd3de" /><rect x={106} y={-82} width={30} height={26} fill="#bcd3de" />
        <circle cx={45} cy={8} r={20} fill="#2b2b33" stroke={INK} strokeWidth={4} /><circle cx={150} cy={8} r={20} fill="#2b2b33" stroke={INK} strokeWidth={4} />
        <circle cx={186} cy={-30} r={8} fill="#fff3b0" />
      </g>
    );
  });
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#8d9196, #a9adb1)', overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        {/* skyline + torres kio inclinadas */}
        {Array.from({length: 22}, (_, i) => <rect key={i} x={i * 92 - 20} y={300 + ((i * 53) % 140)} width={80} height={400} fill="#9a9ea3" />)}
        <g fill="#8e9297"><path d="M780 560 L840 170 L900 170 L840 560Z" /><path d="M1100 560 L1040 170 L1100 170 L1160 560Z" /></g>
        <rect y={560} width={1920} height={340} fill="#5d6066" />
        <rect y={552} width={1920} height={14} fill="#7d8086" />
        {Array.from({length: 12}, (_, i) => <rect key={i} x={((i * 220 - off) % 2640 + 2640) % 2640 - 300} y={745} width={110} height={12} fill="#d9dbde" />)}
        <ellipse cx={crash ? 1060 : 1260 - (st >= 3 ? 0 : 0)} cy={800} rx={260} ry={32} fill="#8fa9b8" opacity={st >= 3 ? 0.85 : 0} stroke="#c7d6de" strokeWidth={4} />
        {cars}
        {/* oficina */}
        <g transform={`translate(${1940 - office * 340} 0)`} opacity={office > 0 ? 1 : 0}>
          <rect x={0} y={190} width={260} height={370} fill="#efe3c8" stroke={INK} strokeWidth={6} />
          {Array.from({length: 12}, (_, i) => <rect key={i} x={24 + (i % 3) * 78} y={220 + Math.floor(i / 3) * 78} width={52} height={52} fill="#c7ced3" stroke={INK} strokeWidth={4} />)}
          <rect x={100} y={480} width={60} height={80} fill="#8a6a4a" stroke={INK} strokeWidth={4} />
          <text x={130} y={175} fontFamily="Rubik" fontWeight={800} fontSize={34} fill={INK} textAnchor="middle">OFICINA</text>
        </g>
        {drops}
      </svg>
      {/* españa en moto */}
      <div style={{position: 'absolute', left: bx, top: crash ? 790 : 640 - Math.abs(Math.sin(f / 6)) * 6 - talk * 8, transform: `rotate(${crash ? -110 : 0}deg)`}}>
        {!crash && (
          <svg width={360} height={240} style={{position: 'absolute', left: -150, top: 30}}>
            <path d="M40 120 Q60 60 150 70 L230 70 Q250 40 250 20" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d="M30 140 Q40 90 140 95 L250 95 Q300 100 300 150 Z" fill="#d1495b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <circle cx={70} cy={170} r={34} fill="#2b2b33" stroke={INK} strokeWidth={6} /><circle cx={265} cy={170} r={34} fill="#2b2b33" stroke={INK} strokeWidth={6} />
            <circle cx={260} cy={20} r={12} fill="#fff3b0" stroke={INK} strokeWidth={4} />
          </svg>
        )}
        <Ball c="es" r={92} mood={crash ? 'shock' : st === 4 ? 'smug' : st >= 2 ? 'happy' : 'n'} acc="helmet" />
      </div>
      {crash && (
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
          <g transform="translate(1480 860) rotate(70)"><path d="M-130 0 Q-120 -50 -20 -45 L90 -45 Q130 -40 130 10 Z" fill="#d1495b" stroke={INK} strokeWidth={6} /><circle cx={-90} cy={30} r={30} fill="#2b2b33" stroke={INK} strokeWidth={6} /><circle cx={90} cy={30} r={30} fill="#2b2b33" stroke={INK} strokeWidth={6} /></g>
          {[0, 1, 2].map((i) => { const a = f / 12 + (i * 2 * Math.PI) / 3; return <text key={i} x={1250 + Math.cos(a) * 120} y={760 + Math.sin(a) * 35} fontSize={44} fill="#f6c445" stroke={INK} strokeWidth={2} textAnchor="middle">★</text>; })}
          {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={1060 + Math.cos(i) * (140 + (f % 30) * 3)} cy={790 - Math.abs(Math.sin(i * 1.7)) * (60 + (f % 30) * 2)} r={10} fill="#b9d3e0" opacity={Math.max(0, 1 - (f % 30) / 30)} />)}
        </svg>
      )}
      {st === 3 && p > 0.6 && <div style={{position: 'absolute', left: 1180, top: 860, fontFamily: 'Rubik', fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 3px 0 #333'}}>"charquito"</div>}
      <div style={{position: 'absolute', left: 20, top: 985, background: '#2a2826', borderRadius: 8, padding: '8px 16px', fontFamily: 'Rubik', fontWeight: 800, fontSize: 30, color: '#f2dca0', letterSpacing: 1.5}}>HACE TRES DÍAS · MADRID</div>
    </div>
  );
};

// ---- pasillo de noche
export const Corr: React.FC<{f: number; p: number; li: number; talkCh: number; talkPt: number}> = ({f, p, li, talkCh, talkPt}) => {
  // li = numero de frase dentro del pasillo (0..5)
  const px = 1450 - Math.min(1, (li + p) / 3) * 450;
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#1f2541, #2b3254)', overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M0 760 L1920 760 L1920 1080 L0 1080Z" fill="#353c5e" />
        <path d="M560 700 L0 1080 M1360 700 L1920 1080" stroke="#2a3050" strokeWidth={4} />
        {[160, 400, 1520, 1760].map((x) => <rect key={x} x={x} y={120} width={36} height={640} fill="#2a3050" />)}
        <rect x={650} y={320} width={620} height={430} fill="#141932" />
        {[760, 900, 1040].map((x) => <rect key={x} x={x} y={230} width={110} height={14} rx={7} fill="#9ea9d6" opacity={0.8} />)}
        <rect x={760} y={360} width={400} height={400} fill="#2c3b5c" stroke="#6f7fb0" strokeWidth={6} />
        <line x1={960} y1={360} x2={960} y2={760} stroke="#6f7fb0" strokeWidth={6} />
        {Array.from({length: 30}, (_, i) => { const x = 770 + ((i * 53) % 380), y = 370 + ((f * 12 + i * 61) % 380); return <line key={i} x1={x} y1={y} x2={x - 5} y2={y + 22} stroke="#a9b8e0" strokeWidth={2} opacity={0.6} />; })}
        {/* mostrador */}
        <rect x={90} y={640} width={560} height={40} fill="#dfe3ec" stroke={INK} strokeWidth={5} />
        <rect x={110} y={680} width={480} height={300} fill="#c8cede" stroke={INK} strokeWidth={5} />
        <rect x={200} y={760} width={300} height={60} rx={8} fill="#fff" stroke={INK} strokeWidth={4} />
        <text x={350} y={802} fontFamily="Rubik" fontWeight={800} fontSize={30} fill={INK} textAnchor="middle">ENFERMERÍA</text>
        {/* charquitos */}
        {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={px + 60 + i * 90} cy={980 + (i % 2) * 20} rx={28 - i * 4} ry={9} fill="#7a8cc0" opacity={0.6} />)}
      </svg>
      <div style={{position: 'absolute', left: 390, top: 560 - Math.abs(Math.sin(f / 8)) * talkCh * 10}}><Ball c="ch" r={95} mood={li === 2 ? 'shock' : li === 4 ? 'closed' : 'wide'} acc="nurse" /></div>
      <div style={{position: 'absolute', left: px, top: 860 - Math.abs(Math.sin(f / 7)) * (8 + talkPt * 8)}}>
        <Ball c="pt" r={105} mood={li >= 4 ? 'happy' : 'worry'} acc="scarf" />
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: -60 + i * 55, top: 40 + ((f * 3 + i * 40) % 120), width: 12, height: 18, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#9fc3ff', opacity: 0.8}} />)}
      </div>
    </div>
  );
};

// ---- adornos de fiesta encima de la habitacion
export const PartyFx: React.FC<{f: number; k: number}> = ({f, k}) => {
  const fl = ['us', 'jp', 'gb', 'nl', 'mx', 'it', 'fr', 'ar', 'cn', 'ma', 'ph', 'de', 'pt', 'ch'];
  const bal = [[180, 290, '#f39c36'], [370, 360, '#f39c36'], [480, 365, '#f6c445'], [620, 195, '#f6c445'], [700, 210, '#ee4b4b'], [800, 210, '#fff'], [890, 165, '#ee4b4b'], [700, 370, '#ee5f6a'], [860, 330, '#1aa37a'], [1180, 190, '#2e7cc9'], [1190, 240, '#2e7cc9'], [1170, 310, '#1aa37a'], [1210, 360, '#f6c445'], [1580, 280, '#ee4b4b']];
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: k}}>
      {bal.map(([x, y, c], i) => {
        const yy = (y as number) + Math.sin(f / 25 + i) * 8 + (1 - k) * 500;
        return <g key={i}><path d={`M${x} ${yy + 52} q-8 40 4 80 q-10 40 0 80`} stroke="#555" strokeWidth={2} fill="none" /><ellipse cx={x as number} cy={yy} rx={42} ry={52} fill={c as string} stroke={INK} strokeWidth={4} /><ellipse cx={(x as number) - 14} cy={yy - 18} rx={9} ry={13} fill="#fff" opacity={0.5} /></g>;
      })}
      <path d="M0 150 Q960 230 1920 150" stroke={INK} strokeWidth={3} fill="none" />
      {fl.map((c, i) => {
        const x = 60 + i * 133, y = 150 + Math.sin((x / 1920) * Math.PI) * 58;
        return <g key={c} transform={`translate(${x} ${y}) rotate(${Math.sin(f / 20 + i) * 4})`}><clipPath id={`bt${i}`}><path d="M-34 0 L34 0 L0 62Z" /></clipPath><image href={staticFile(`flags/${c}.svg`)} x={-34} y={0} width={68} height={62} preserveAspectRatio="none" clipPath={`url(#bt${i})`} /><path d="M-34 0 L34 0 L0 62Z" fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>;
      })}
      {Array.from({length: 70}, (_, i) => {
        const x = (i * 211) % 1920, y = ((f * (3 + (i % 4)) + i * 97) % 1150) - 40;
        return <rect key={i} x={x + Math.sin(f / 15 + i) * 20} y={y} width={14} height={9} fill={['#ee4b4b', '#2e7cc9', '#f6c445', '#1aa37a', '#fff'][i % 5]} transform={`rotate(${f * 4 + i * 40} ${x} ${y})`} />;
      })}
    </svg>
  );
};

// posiciones de la fiesta (como en la ref)
export const PARTY: [string, number, number, number, Mood][] = [
  ['pt', 1170, 595, 105, 'happy'], ['ma', 1030, 690, 78, 'happy'], ['ph', 1690, 555, 78, 'happy'], ['gb', 1560, 765, 88, 'happy'], ['nl', 1830, 720, 80, 'happy'],
  ['de', 120, 760, 78, 'happy'], ['ch', 1330, 800, 95, 'wide'], ['fr', 880, 760, 76, 'happy'], ['cn', 240, 930, 85, 'happy'], ['ar', 470, 935, 80, 'happy'],
  ['mx', 760, 920, 88, 'happy'], ['us', 1010, 905, 90, 'happy'], ['jp', 1260, 905, 82, 'happy'], ['it', 1420, 990, 80, 'happy'],
];

// ---- tarjeta gigante final
const NOTES: [string, string, number, number, number][] = [
  ['jp', '¡Ven a Coria pronto!', 170, 470, -3], ['nl', '¡Beterschap!', 620, 455, 2], ['mx', '¡Échale ganas!', 1010, 460, -1], ['us', '¿Tapas pronto?', 1390, 475, 3],
  ['gb', 'No worries, mate', 200, 590, 1], ['cn', '¡Recuperación rápida!', 640, 580, -2], ['it', '¡Guarisci presto!', 1350, 600, 2],
  ['ar', '¡Fuerza, che!', 220, 790, -2], ['ph', '¡Magpagaling ka!', 640, 800, 1], ['ma', '¡Mejórate, amigo!', 1030, 820, -1], ['fr', '¡Bon rétablissement!', 1390, 800, 2], ['de', '¡Gute Besserung!', 1080, 900, -2],
];
export const Giant: React.FC<{f: number; p: number; li: number}> = ({f, p, li}) => {
  const k = ease(Math.min(1, (li + p) * 3));
  const tot = li + p; // 0..3
  return (
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#bfe0fb, #e3f1fd)', overflow: 'hidden'}}>
      {[[1400, 40, 70, '#d9b4e0'], [1790, 210, 60, '#f3b1c6'], [580, 240, 120, '#d6e6c8'], [1170, 1040, 60, '#a9d2ef'], [1880, 760, 45, '#ecebc9'], [1420, 1060, 45, '#f3b1c6'], [0, 240, 40, '#ecebc9']].map(([x, y, r, c], i) => (
        <div key={i} style={{position: 'absolute', left: (x as number) - (r as number), top: (y as number) - (r as number) + Math.sin(f / 40 + i) * 10, width: (r as number) * 2, height: (r as number) * 2, borderRadius: 999, background: c as string, opacity: 0.7}} />
      ))}
      {['pt', 'us', 'jp', 'gb', 'nl', 'mx', 'cn', 'it', 'ar', 'ph', 'fr', 'ma', 'de'].map((c, i) => (
        <div key={c} style={{position: 'absolute', left: 140 + i * 125, top: 260 - Math.abs(Math.sin(f / 10 + i)) * 14 + (1 - ease(k * 1.5 - i * 0.03)) * -400}}><Ball c={c} r={36} mood="happy" /></div>
      ))}
      <div style={{position: 'absolute', left: 100, top: 315, width: 1720, height: 690, background: '#fffcf3', border: `9px solid ${INK}`, borderRadius: 60, transform: `rotate(-1deg) scale(${0.7 + k * 0.3})`, opacity: k}}>
        <div style={{position: 'absolute', top: 18, width: '100%', textAlign: 'center', fontFamily: 'Lilita', fontSize: 86, color: '#d63031', WebkitTextStroke: '5px #8e1b1b', paintOrder: 'stroke fill'}}>¡MEJÓRATE PRONTO, ESPAÑA!</div>
        <div style={{position: 'absolute', left: 0, top: 128, width: '100%', height: 3, background: '#e4d8c2'}} />
      </div>
      {NOTES.map(([c, t, x, y, r], i) => {
        const kk = ease((tot * 1.6 - 0.3 - i * 0.11) * 3);
        return kk > 0 ? (
          <div key={c} style={{position: 'absolute', left: x, top: y, transform: `rotate(${r}deg) scale(${kk})`, display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Lilita', fontSize: 36, color: ['#1e5aa8', '#d9622b', '#1f8f57', '#7a3aa8', '#c0392b'][i % 5]}}>
            <img src={staticFile(`flags/${c}.svg`)} style={{width: 34, height: 24, borderRadius: 4, border: '2px solid #333'}} />{t}
          </div>
        ) : null;
      })}
      {tot > 1.05 && (
        <div style={{position: 'absolute', left: 960, top: 700, transform: `translate(-50%,-50%) rotate(-2deg) scale(${ease((tot - 1.05) * 3)})`, background: '#fff3a8', border: `5px solid ${INK}`, borderRadius: 14, padding: '10px 26px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'Lilita', fontSize: 52, color: '#1e3f8a', whiteSpace: 'nowrap'}}>
          <img src={staticFile('flags/pt.svg')} style={{width: 54, height: 38, borderRadius: 5, border: '2px solid #333'}} />¡Recupérate, hermano! · Melhoras, irmão!
        </div>
      )}
    </div>
  );
};

// ---- pantalla final
export const End: React.FC<{f: number; p: number}> = ({f, p}) => {
  const k = ease(p * 4);
  const bs = ['pt', 'es', 'jp', 'us', 'mx', 'gb', 'fr', 'ar'];
  const acc: Record<string, string | null> = {jp: 'headband', us: 'cap', mx: 'sombrero', gb: 'sunhat', fr: 'beret', ar: 'gaucho', pt: 'scarf', es: null};
  return (
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 30%, #3e2f74, #1d1a3f)'}}>
      <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: 'Lilita', fontSize: 98, lineHeight: '118px', color: '#f6c445', textShadow: '0 7px 0 #8a5a10', opacity: k, transform: `scale(${0.8 + k * 0.2})`}}>¿QUÉ PAÍS VISITARÍA<br />PRIMERO AL TUYO?</div>
      {bs.map((c, i) => (
        <div key={c} style={{position: 'absolute', left: 260 + i * 200, top: 870 - Math.abs(Math.sin(f / 9 + i * 0.7)) * 40 + (1 - ease(p * 3 - i * 0.05)) * 400}}><Ball c={c} r={68} mood="happy" acc={acc[c]} bandage={c === 'es'} /></div>
      ))}
    </div>
  );
};
