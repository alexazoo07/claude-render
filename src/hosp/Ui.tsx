import React from 'react';
import {staticFile, interpolate, spring} from 'remotion';
import {Ball} from './Ball';

const INK = '#1d1d29';
export const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));

// caja de dialogo arriba izq. shown = palabras ya dichas
export const Dlg: React.FC<{who: string; name: string; col: string; words: string[]; shown: number; story?: boolean; op?: number}> = ({who, name, col, words, shown, story, op = 1}) => {
  const txt = words.slice(0, shown).join(' ');
  // altura segun lineas q ocuparia el texto entero (como la ref, crece)
  const full = words.join(' ');
  const cpl = story ? 52 : 56;
  const lines = Math.max(1, Math.ceil(est(txt) / cpl));
  const h = 74 + lines * 43 + 6;
  return (
    <div style={{position: 'absolute', left: 40, top: 27, width: 1078, height: h, borderRadius: 18, background: 'rgba(32,35,47,0.96)', boxShadow: '0 10px 26px rgba(0,0,0,0.35)', opacity: op}}>
      <div style={{position: 'absolute', left: 28, top: 16, display: 'flex', alignItems: 'center', gap: 12}}>
        {!story && who !== 'ch' && <div style={{width: 31, height: 31, borderRadius: 16, overflow: 'hidden', border: '2px solid #fff', boxSizing: 'border-box'}}><img src={staticFile(`hosp/f/${who}.svg`)} style={{width: '100%', height: '100%'}} /></div>}
        {!story && who === 'ch' && <div style={{width: 31, height: 31, borderRadius: 16, background: '#e0312b', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff', boxSizing: 'border-box'}}><div style={{color: '#fff', fontFamily: 'Rubik', fontWeight: 800, fontSize: 24, lineHeight: '24px', marginTop: -2}}>+</div></div>}
        <div style={{fontFamily: 'Rubik', fontWeight: 800, fontSize: 23, color: story ? '#f4c04e' : col, letterSpacing: 0.3}}>{story ? 'HISTORIA' : name}</div>
      </div>
      <div style={{position: 'absolute', left: 28, top: 54, width: 1020, fontFamily: 'Rubik', fontWeight: 600, fontSize: 33, lineHeight: '43px', color: '#fff', fontStyle: story ? 'italic' : 'normal'}}>{txt}</div>
    </div>
  );
  void full;
};
const est = (s: string) => s.length * 1.0;

// marcador abajo dcha "¿QUIEN VISITO A ESPAÑA?"
export const Counter: React.FC<{cards: number; vis: number; pop: number; popV: number; op?: number}> = ({cards, vis, pop, popV, op = 1}) => (
  <div style={{position: 'absolute', left: 1552, top: 862, width: 330, height: 196, transform: 'rotate(-2deg)', opacity: op}}>
    <div style={{position: 'absolute', inset: 0, background: '#fbf8f1', border: `4px solid ${INK}`, borderRadius: 10, boxShadow: '4px 6px 0 rgba(0,0,0,0.18)'}} />
    <div style={{position: 'absolute', top: 18, width: '100%', textAlign: 'center', fontFamily: 'Lilita', fontSize: 27, lineHeight: '31px', color: '#d63031'}}>¿QUIÉN VISITÓ<br />A ESPAÑA?</div>
    <div style={{position: 'absolute', left: 22, top: 98, fontFamily: 'Rubik', fontWeight: 600, fontSize: 25, color: INK}}>✉ Le envió tarjeta</div>
    <div style={{position: 'absolute', right: 20, top: 88, fontFamily: 'Lilita', fontSize: 40, color: INK, transform: `scale(${1 + pop * 0.5})`}}>{cards}</div>
    <div style={{position: 'absolute', left: 22, top: 144, fontFamily: 'Rubik', fontWeight: 600, fontSize: 25, color: INK}}>♥ Le visitó</div>
    <div style={{position: 'absolute', right: 20, top: 134, fontFamily: 'Lilita', fontSize: 40, color: vis > 0 ? '#1aa39a' : '#d63031', transform: `scale(${1 + popV * 0.6})`}}>{vis}</div>
  </div>
);

// tarjeta grande "HA ENVIADO UNA TARJETA"
export const Card: React.FC<{c: string; name: string; msg: string; acc?: string | null; k: number; t: number; x?: number; y?: number; rot?: number; sc?: number}> = ({c, name, msg, acc, k, t, x = 1200, y = 262, rot = -3, sc = 1}) => {
  const e = ease(k);
  const yy = y + (1 - e) * 700;
  return (
    <div style={{position: 'absolute', left: x, top: yy, width: 470, height: 590, transform: `rotate(${rot + (1 - e) * 12}deg) scale(${sc})`, transformOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', inset: 0, background: '#fbf8f1', border: `5px solid ${INK}`, borderRadius: 20, overflow: 'hidden', boxShadow: '6px 10px 0 rgba(0,0,0,0.2)'}}>
        <img src={staticFile(`flags/${c}.svg`)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: 165, objectFit: 'cover'}} />
        <div style={{position: 'absolute', left: 0, top: 160, width: '100%', height: 5, background: INK}} />
      </div>
      <div style={{position: 'absolute', left: 22, top: 36, background: '#23283a', color: '#fff', fontFamily: 'Rubik', fontWeight: 800, fontSize: 19, padding: '6px 14px', borderRadius: 8, letterSpacing: 0.5}}>TE ENVÍA UNA TARJETA</div>
      <div style={{position: 'absolute', top: 186, width: '100%', textAlign: 'center', fontFamily: 'Lilita', fontSize: 44, color: INK}}>{name}</div>
      <div style={{position: 'absolute', top: 248, left: 40, width: 390, textAlign: 'center', fontFamily: 'Lilita', fontSize: 28, lineHeight: '33px', color: '#d63031'}}>{msg}</div>
      <div style={{position: 'absolute', left: 235, top: 455}}>
        <div style={{position: 'absolute', left: -110, top: -110, width: 220, height: 220, borderRadius: 110, background: '#fff', border: `5px solid ${INK}`, boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: 0, top: Math.sin(t / 14) * 3}}><Ball c={c} r={88} mood="happy" acc={acc} /></div>
      </div>
    </div>
  );
};

// burbuja de comentario / like (la de "I'M COMING FROM...")
export const Bubble: React.FC<{txt: string; k: number; kind: 'comment' | 'like' | 'liked'; x?: number; y?: number}> = ({txt, k, kind, x = 1800, y = 128}) => {
  const e = ease(k * 1.3);
  const blue = kind === 'liked';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-100%,0) scale(${0.6 + e * 0.4})`, transformOrigin: '100% 50%', opacity: e}}>
      <div style={{background: blue ? '#2f7cf6' : '#fff', color: blue ? '#fff' : INK, border: `3px solid ${blue ? '#2f7cf6' : INK}`, borderRadius: 30, padding: '8px 18px', display: 'flex', alignItems: 'center', gap: 10, fontFamily: 'Lilita', fontSize: 28, whiteSpace: 'nowrap', boxShadow: '3px 4px 0 rgba(0,0,0,0.18)'}}>
        {kind === 'comment' && <div style={{width: 26, height: 22, background: '#e53935', borderRadius: 5, position: 'relative'}}><div style={{position: 'absolute', left: 5, top: 6, width: 16, height: 3, background: '#fff'}} /><div style={{position: 'absolute', left: 5, top: 12, width: 11, height: 3, background: '#fff'}} /></div>}
        {kind !== 'comment' && <span style={{fontSize: 26}}>👍</span>}
        <span>{txt}</span>
      </div>
    </div>
  );
};

export const pop = (f: number, at: number, fps = 60) => {
  if (at < 0 || f < at) return 0;
  const d = (f - at) / fps;
  return d > 0.5 ? 0 : Math.sin((d / 0.5) * Math.PI);
};
export {interpolate, spring};
