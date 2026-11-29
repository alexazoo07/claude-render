// Elementos en espacio de pantalla, sincronizados con la voz y anclados a coordenadas cuando procede.
import React from 'react';
import {geoAzimuthalEqualArea, geoPath} from 'd3-geo';
import {Img, interpolate, Easing, staticFile} from 'remotion';
import type {Cam, Layer} from '../types';
import {projector} from '../engine/camera';
import {FONTS, PALETTE} from '../engine/palette';
import {layerProgress} from '../engine/overlay';
import {MercatorMap} from './Mercator';
import type {GeoDB} from '../engine/geo';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eOut = Easing.out(Easing.cubic);
const shadow = '0 2px 10px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.9)';

type P = {layers: Layer[]; t: number; sceneEnd: number; cam: Cam; w: number; h: number; db: GeoDB | null; img?: (src: string) => HTMLImageElement | null};

export const Hud: React.FC<P> = ({layers, t, sceneEnd, cam, w, h, db, img}) => {
  const proj = projector(cam, w, h);
  return (
    <>
      {layers.map((l, i) => {
        const {p, alpha, active} = layerProgress(l, t, sceneEnd);
        if (!active || alpha <= 0) return null;
        const key = l.id ?? `${l.kind}-${i}`;
        switch (l.kind) {
          case 'label':
            if (l.onMap !== false) return null;
            return <ScreenLabel key={key} l={l} p={p} a={alpha} pos={proj(l.lon, l.lat)} />;
          case 'photo':
            return <PhotoCard key={key} l={l} p={p} a={alpha} pos={proj(l.lon, l.lat)} w={w} h={h} t={t} />;
          case 'stat':
            return <Stat key={key} l={l} p={p} a={alpha} />;
          case 'bars':
            return <Bars key={key} l={l} p={p} a={alpha} />;
          case 'compare':
            return db ? <Compare key={key} l={l} p={p} a={alpha} db={db} w={w} h={h} /> : null;
          case 'timeline':
            return <Timeline key={key} l={l} p={p} a={alpha} />;
          case 'chapter':
            return <Chapter key={key} l={l} p={p} a={alpha} />;
          case 'mercator':
            return db ? <MercatorMap key={key} l={l} t={t} alpha={alpha} db={db} img={img ? img('tex/earth_8k.jpg') : null} w={w} h={h} /> : null;
          case 'card':
            return <Card key={key} l={l} p={p} a={alpha} t={t} />;
          case 'stamp':
            return <Stamp key={key} l={l} p={p} a={alpha} />;
          case 'source':
            return (
              <div key={key} style={{position: 'absolute', left: 56, bottom: 34, opacity: alpha * 0.8, fontFamily: FONTS.body, fontSize: 19, color: PALETTE.textDim, textShadow: shadow, letterSpacing: 0.3}}>
                Fuente: {l.text}
              </div>
            );
          default:
            return null;
        }
      })}
    </>
  );
};

const ScreenLabel: React.FC<{l: Extract<Layer, {kind: 'label'}>; p: number; a: number; pos: {x: number; y: number; visible: boolean}}> = ({l, p, a, pos}) => {
  if (!pos.visible) return null;
  const s = eOut(clamp(p * 1.4));
  return (
    <div style={{position: 'absolute', left: pos.x, top: pos.y, transform: `translate(-50%,-110%) translateY(${(1 - s) * 18}px)`, opacity: a * s, textAlign: 'center', whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: FONTS.heavy, fontWeight: 800, fontSize: l.size ?? 40, letterSpacing: '0.08em', color: l.color ?? '#fff', textShadow: shadow}}>{l.text.toUpperCase()}</div>
      {l.sub ? <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: (l.size ?? 40) * 0.5, color: PALETTE.textDim, textShadow: shadow, marginTop: 2}}>{l.sub}</div> : null}
    </div>
  );
};

const PhotoCard: React.FC<{l: Extract<Layer, {kind: 'photo'}>; p: number; a: number; pos: {x: number; y: number; visible: boolean}; w: number; h: number; t: number}> = ({l, p, a, pos, w, h, t}) => {
  const cw = l.w ?? 460, chh = cw * 0.62;
  const side = l.side ?? (pos.x > w / 2 ? 'left' : 'right');
  const cx = side === 'left' ? Math.max(70, pos.x - cw - 140) : Math.min(w - cw - 70, pos.x + 140);
  const cy = clamp(pos.y - chh * 0.75, 80, h - chh - 110);
  const s = eOut(clamp(p * 1.25));
  const anchorX = side === 'left' ? cx + cw : cx;
  const kb = 1.04 + 0.05 * clamp((t - l.t) / 8);
  return (
    <>
      {pos.visible ? (
        <svg width={w} height={h} style={{position: 'absolute', inset: 0, opacity: a * clamp(p * 2)}}>
          <line x1={pos.x} y1={pos.y} x2={pos.x + (anchorX - pos.x) * s} y2={pos.y + (cy + chh / 2 - pos.y) * s} stroke="#fff" strokeWidth={2.5} strokeDasharray="7 6" />
          <circle cx={pos.x} cy={pos.y} r={7} fill={PALETTE.danger} stroke="#fff" strokeWidth={2.5} />
        </svg>
      ) : null}
      <div
        style={{
          position: 'absolute', left: cx, top: cy, width: cw, height: chh, opacity: a,
          transform: `perspective(1400px) rotateY(${(side === 'left' ? 1 : -1) * (1 - s) * 25}deg) scale(${0.82 + 0.18 * s})`,
          transformOrigin: side === 'left' ? 'right center' : 'left center',
          border: '6px solid #fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 18px 50px rgba(0,0,0,0.6)', background: '#111',
        }}
      >
        <Img src={staticFile(l.src)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`}} />
        {l.caption ? (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '22px 14px 9px', background: 'linear-gradient(transparent, rgba(0,0,0,0.75))', fontFamily: FONTS.body, fontWeight: 700, fontSize: 19, color: '#fff'}}>{l.caption}</div>
        ) : null}
      </div>
    </>
  );
};

const posStyle = (pos: string | undefined): React.CSSProperties => {
  switch (pos) {
    case 'tl': return {left: 70, top: 70};
    case 'tr': return {right: 70, top: 70, textAlign: 'right'};
    case 'bl': return {left: 70, bottom: 90};
    case 'center': return {left: '50%', top: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center'};
    case 'br':
    default: return {right: 70, bottom: 90, textAlign: 'right'};
  }
};

const fmt = (v: number, d = 0) => v.toLocaleString('es-ES', {minimumFractionDigits: d, maximumFractionDigits: d});

const Stat: React.FC<{l: Extract<Layer, {kind: 'stat'}>; p: number; a: number}> = ({l, p, a}) => {
  const v = l.value * eOut(clamp(p));
  const s = eOut(clamp(p * 2));
  return (
    <div style={{position: 'absolute', ...posStyle(l.pos), opacity: a}}>
      <div style={{transform: `translateY(${(1 - s) * 30}px)`, opacity: s}}>
        <div style={{fontFamily: FONTS.display, fontWeight: 800, fontSize: 150, lineHeight: 0.9, color: l.color ?? PALETTE.highlight, textShadow: '0 6px 28px rgba(0,0,0,0.6)', fontVariantNumeric: 'tabular-nums'}}>
          {l.prefix ?? ''}
          {l.year ? String(Math.round(v)) : fmt(v, l.decimals ?? 0)}
          {l.suffix ? <span style={{fontSize: 80, marginLeft: 10}}>{l.suffix}</span> : null}
        </div>
        {l.label ? (
          <div style={{fontFamily: FONTS.heavy, fontWeight: 700, fontSize: 32, letterSpacing: '0.12em', color: '#fff', textShadow: shadow, marginTop: 8, textTransform: 'uppercase'}}>{l.label}</div>
        ) : null}
      </div>
    </div>
  );
};

const Bars: React.FC<{l: Extract<Layer, {kind: 'bars'}>; p: number; a: number}> = ({l, p, a}) => {
  const max = Math.max(...l.items.map((x) => x.value));
  const side: React.CSSProperties = l.pos === 'left' ? {left: 80} : l.pos === 'center' ? {left: '50%', transform: 'translateX(-50%)'} : {right: 80};
  return (
    <div style={{position: 'absolute', top: 170, ...side, width: 720, opacity: a, padding: '26px 30px', background: PALETTE.panel, borderRadius: 18, backdropFilter: 'blur(6px)'}}>
      {l.title ? <div style={{fontFamily: FONTS.heavy, fontWeight: 800, fontSize: 30, color: '#fff', letterSpacing: '0.08em', marginBottom: 18, textTransform: 'uppercase'}}>{l.title}</div> : null}
      {l.items.map((it, i) => {
        const u = eOut(clamp((p * 1.6 - i * 0.12)));
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, margin: '12px 0', opacity: clamp(u * 3)}}>
            {it.flag ? <Img src={staticFile(`flags/4x3/${it.flag}.svg`)} style={{width: 46, height: 34, borderRadius: 4, objectFit: 'cover'}} /> : null}
            <div style={{width: 170, fontFamily: FONTS.body, fontWeight: 700, fontSize: 24, color: '#fff'}}>{it.label}</div>
            <div style={{flex: 1, height: 30, background: 'rgba(255,255,255,0.08)', borderRadius: 6, overflow: 'hidden'}}>
              <div style={{width: `${(it.value / max) * 100 * u}%`, height: '100%', background: it.color ?? PALETTE.highlight, borderRadius: 6}} />
            </div>
            <div style={{width: 150, textAlign: 'right', fontFamily: FONTS.display, fontWeight: 800, fontSize: 34, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>
              {fmt(it.value * u)} {l.unit ?? ''}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// comparación de superficies con proyección acimutal de áreas iguales y MISMA escala para todos
const Compare: React.FC<{l: Extract<Layer, {kind: 'compare'}>; p: number; a: number; db: GeoDB; w: number; h: number}> = ({l, p, a, db, w, h}) => {
  const items = l.iso3.map((k) => ({k, c: db.countries[k]})).filter((x) => x.c);
  const scale = 1150 / 2.2; // se ajusta abajo al mayor
  const projs = items.map(({c}) => geoAzimuthalEqualArea().rotate([-c.c[0], -c.c[1]]).scale(scale).translate([0, 0]));
  const boxes = items.map(({c}, i) => geoPath(projs[i]).bounds(c.g as any));
  const maxDim = Math.max(...boxes.map((b) => Math.max(b[1][0] - b[0][0], (b[1][1] - b[0][1]) * 1.6)));
  const k = Math.min((w * 0.8) / items.length / maxDim, (h * 0.55) / (maxDim / 1.6));
  const overlay = l.mode === 'overlay';
  const colors = [PALETTE.highlight, PALETTE.route, PALETTE.danger, PALETTE.cold];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a, background: `rgba(2,8,16,${0.55 * clamp(p * 2)})`}}>
      {l.title ? <div style={{position: 'absolute', top: 70, width: '100%', textAlign: 'center', fontFamily: FONTS.heavy, fontWeight: 800, fontSize: 44, color: '#fff', letterSpacing: '0.1em', textShadow: shadow}}>{l.title.toUpperCase()}</div> : null}
      <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
        {items.map(({k: iso, c}, i) => {
          const pr = projs[i];
          const path = geoPath(pr)(c.g as any) ?? '';
          const cx = overlay ? w / 2 : (w / (items.length + 1)) * (i + 1);
          const u = eOut(clamp(p * 1.5 - i * 0.2));
          return (
            <g key={iso} transform={`translate(${cx},${h * 0.55}) scale(${k * u})`} opacity={clamp(u * 2)}>
              <path d={path} fill={colors[i % 4]} fillOpacity={overlay ? 0.45 : 0.85} stroke="#fff" strokeWidth={2.5 / (k * Math.max(u, 0.01))} />
            </g>
          );
        })}
      </svg>
      {!overlay
        ? items.map(({k: iso, c}, i) => (
            <div key={iso} style={{position: 'absolute', top: h * 0.86, left: (w / (items.length + 1)) * (i + 1), transform: 'translateX(-50%)', textAlign: 'center', opacity: clamp(p * 2 - 0.5)}}>
              <div style={{fontFamily: FONTS.heavy, fontWeight: 800, fontSize: 38, color: '#fff', letterSpacing: '0.08em', textShadow: shadow}}>{c.n.toUpperCase()}</div>
            </div>
          ))
        : null}
    </div>
  );
};

const Timeline: React.FC<{l: Extract<Layer, {kind: 'timeline'}>; p: number; a: number}> = ({l, p, a}) => {
  const n = l.items.length;
  const u = eOut(clamp(p));
  return (
    <div style={{position: 'absolute', left: 140, right: 140, bottom: 120, height: 140, opacity: a}}>
      <div style={{position: 'absolute', top: 40, left: 0, height: 4, width: `${u * 100}%`, background: 'rgba(255,255,255,0.85)', borderRadius: 2}} />
      {l.items.map((it, i) => {
        const x = n === 1 ? 50 : (i / (n - 1)) * 100;
        const on = (l.active ?? n - 1) === i;
        const vis = clamp((u * 100 - x) / 6 + 1);
        return (
          <div key={i} style={{position: 'absolute', left: `${x}%`, top: 0, transform: 'translateX(-50%)', textAlign: 'center', opacity: vis}}>
            <div style={{fontFamily: FONTS.display, fontWeight: 800, fontSize: on ? 40 : 30, color: on ? PALETTE.highlight : '#fff', textShadow: shadow, height: 30, lineHeight: '30px'}}>{it.year}</div>
            <div style={{width: on ? 22 : 14, height: on ? 22 : 14, borderRadius: 99, background: on ? PALETTE.highlight : '#fff', margin: `${on ? 2 : 6}px auto 0`, boxShadow: on ? `0 0 18px ${PALETTE.highlight}` : undefined}} />
            <div style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 21, color: '#fff', textShadow: shadow, marginTop: 10, width: 230}}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};

const Chapter: React.FC<{l: Extract<Layer, {kind: 'chapter'}>; p: number; a: number}> = ({l, p, a}) => {
  const s = eOut(clamp(p * 1.3));
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: a, background: `radial-gradient(ellipse at center, rgba(0,0,0,${0.45 * s}) 0%, rgba(0,0,0,0) 70%)`}}>
      <div style={{textAlign: 'center', transform: `translateY(${(1 - s) * 24}px)`}}>
        {l.kicker ? <div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 26, letterSpacing: '0.4em', color: PALETTE.highlight, marginBottom: 14, textShadow: shadow}}>{l.kicker.toUpperCase()}</div> : null}
        <div style={{height: 3, width: 520 * s, background: '#fff', margin: '0 auto 22px', opacity: 0.8}} />
        <div style={{fontFamily: FONTS.display, fontWeight: 800, fontSize: 104, letterSpacing: '0.04em', color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,0.7)', lineHeight: 1}}>{l.title.toUpperCase()}</div>
        <div style={{height: 3, width: 520 * s, background: '#fff', margin: '22px auto 0', opacity: 0.8}} />
      </div>
    </div>
  );
};

export const SubtitleBurn: React.FC<{cues: {s: number; e: number; text: string}[]; t: number}> = ({cues, t}) => {
  const c = cues.find((x) => t >= x.s && t <= x.e);
  if (!c) return null;
  return (
    <div style={{position: 'absolute', bottom: 60, width: '100%', textAlign: 'center'}}>
      <span style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 38, color: '#fff', background: 'rgba(0,0,0,0.55)', padding: '6px 16px', borderRadius: 8, whiteSpace: 'pre-line', lineHeight: 1.35}}>{c.text}</span>
    </div>
  );
};

export {interpolate};

const cardPos = (pos?: string): React.CSSProperties => {
  switch (pos) {
    case 'tl': return {left: 70, top: 70};
    case 'tr': return {right: 70, top: 70};
    case 'bl': return {left: 70, bottom: 80};
    case 'left': return {left: 70, top: '50%', transform: 'translateY(-50%)'};
    case 'right': return {right: 70, top: '50%', transform: 'translateY(-50%)'};
    case 'br':
    default: return {right: 70, bottom: 80};
  }
};

const Card: React.FC<{l: Extract<Layer, {kind: 'card'}>; p: number; a: number; t: number}> = ({l, p, a, t}) => {
  const s = eOut(clamp(p * 1.6));
  const acc = l.accent ?? PALETTE.highlight;
  const gap = l.lineGap ?? 0.35;
  return (
    <div style={{position: 'absolute', ...cardPos(l.pos), opacity: a}}>
      <div style={{transform: `translateX(${(1 - s) * (l.pos?.includes('l') ? -40 : 40)}px)`, opacity: s, minWidth: 420, maxWidth: 620, background: 'rgba(6,14,24,0.78)', borderRadius: 16, padding: '22px 28px', borderLeft: `6px solid ${acc}`, boxShadow: '0 14px 40px rgba(0,0,0,0.5)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          {l.icon ? <Img src={staticFile(`icons/${l.icon}.svg`)} style={{width: 40, height: 40, padding: 8, borderRadius: 99, background: acc}} /> : null}
          <div style={{fontFamily: FONTS.heavy, fontWeight: 800, fontSize: 32, letterSpacing: '0.06em', color: '#fff', textTransform: 'uppercase'}}>{l.title}</div>
        </div>
        {(l.lines ?? []).map((ln, i) => {
          const t0 = l.lineTimes?.[i] ?? l.t + 0.3 + i * gap;
          const u = eOut(clamp((t - t0) / 0.35));
          return (
            <div key={i} style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 27, color: '#e8eef5', marginTop: 12, opacity: u, transform: `translateY(${(1 - u) * 12}px)`}}>
              {ln}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Stamp: React.FC<{l: Extract<Layer, {kind: 'stamp'}>; p: number; a: number}> = ({l, p, a}) => {
  const u = clamp(p * 2.2);
  const sc = 1.9 - 0.9 * eOut(u) + 0.06 * Math.sin(Math.PI * clamp(u * 1.4));
  const top = l.pos === 'top' ? '22%' : l.pos === 'bottom' ? '78%' : '50%';
  const col = l.color ?? PALETTE.danger;
  return (
    <div style={{position: 'absolute', left: '50%', top, transform: `translate(-50%,-50%) rotate(${l.rotate ?? -8}deg) scale(${sc})`, opacity: a * clamp(u * 3)}}>
      <div style={{fontFamily: FONTS.display, fontWeight: 800, fontSize: l.size ?? 150, letterSpacing: '0.06em', color: col, border: `10px solid ${col}`, borderRadius: 18, padding: '0 34px', textShadow: '0 6px 30px rgba(0,0,0,0.6)', boxShadow: '0 6px 30px rgba(0,0,0,0.45)', background: 'rgba(0,0,0,0.25)', lineHeight: 1.15}}>
        {l.text.toUpperCase()}
      </div>
    </div>
  );
};
