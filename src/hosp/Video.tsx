import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import './Fonts';
import T from './tl.json';
import {Room, Cast} from './Room';
import {Ball, Mood} from './Ball';
import {Dlg, Counter, Card, Bubble, ease, pop} from './Ui';
import {STORIES} from './Story';
import {Street, Corr, PartyFx, PARTY, Giant, End} from './Scenes';

type Ln = {id: string; who: string; a: number; s: number; e: number; w: [string, number][]; amp: number[]; st: any};
const L = (T as any).L as Ln[];
const NAMES = (T as any).names as Record<string, [string, string]>;
const CARD = (T as any).card as Record<string, [string, string, string | null]>;
const ACC = (T as any).acc as Record<string, string | null>;

// orden en q llegan las tarjetas (pa el alfeizar)
const ORDER: string[] = [];
L.forEach((l) => { if (l.st.card && !ORDER.includes(l.st.card)) ORDER.push(l.st.card); });

const idxAt = (f: number) => { let i = 0; for (let j = 0; j < L.length; j++) if (L[j].s - 12 <= f) i = j; return i; };
const talkOf = (l: Ln, f: number) => { const k = Math.floor((f - l.a) / 3); return k >= 0 && k < l.amp.length ? l.amp[k] : 0; };
// cuando empezo a mostrarse el valor actual de una clave (pa animaciones)
const eq = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
const since = (i: number, key: string) => { const v = L[i].st[key]; let j = i; while (j > 0 && eq(L[j - 1].st[key], v)) j--; return L[j].s - 12; };
const prevVal = (i: number, key: string) => { const v = L[i].st[key]; let j = i; while (j > 0 && eq(L[j - 1].st[key], v)) j--; return j > 0 ? L[j - 1].st[key] : undefined; };

const RoomScene: React.FC<{i: number; f: number}> = ({i, f}) => {
  const l = L[i], st = l.st;
  const speaking = f >= l.a && f <= l.e + 6 ? l.who : '';
  const tk = speaking ? talkOf(l, f) : 0;
  const bob = (w: string) => (speaking === w ? Math.abs(Math.sin(f / 5)) * tk * 12 : 0);
  // hora: se anima desde la anterior
  const t0 = since(i, 'tm'); const tmPrev = prevVal(i, 'tm') ?? st.tm;
  const tm = interpolate(f, [t0, t0 + 45], [tmPrev, st.tm], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const party = st.party ? ease((f - since(i, 'party')) / 30) : 0;
  const night0 = st.night ? interpolate(f, [since(i, 'night'), since(i, 'night') + 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const night = night0 * (1 - party * 0.85);
  const closed = st.closed ? ease((f - since(i, 'closed') - 30) / 25) : 0;
  const nCards = st.cards || 0;
  const cardNow = st.card || '';
  const sill = ORDER.slice(0, nCards).filter((c) => c !== cardNow);
  const cardK = cardNow ? Math.min(1, (f - since(i, 'card')) / 22) : 0;
  const blink = (f + i * 37) % 200 < 7;
  // camara: zoom suave cuando portugal esta en la silla (sin fiesta)
  const zt = st.visitor && !st.party ? ease((f - since(i, 'visitor')) / 60) : 0;
  const zc = party ? 0 : zt;
  const sc = 1 + zc * 0.18;
  const storm = st.storm ? ((f % 190) < 6 ? 0.35 : 0) : 0;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${sc})`, transformOrigin: '760px 640px'}}>
        <Room f={f} tmin={tm} night={night} closed={closed} sill={sill} castTxt={st.cast ? 1 : 0} />
        {/* portugal en la silla */}
        {st.visitor && !st.party && <div style={{position: 'absolute', left: 1170, top: 600 - bob('pt') + Math.sin(f / 30) * 3}}><Ball c="pt" r={105} mood={st.m === 'cry' ? 'happy' : 'n'} lx={-0.6} acc="scarf" blink={blink} t={f} /></div>}
        {/* españa en la cama */}
        <div style={{position: 'absolute', left: 500, top: 555 - bob('es') + Math.sin(f / 40) * 2}}>
          <Ball c="es" r={118} mood={(party ? 'happy' : st.m || 'n') as Mood} bandage lx={0.35} blink={blink} t={f} acc={party ? 'party' : null} />
        </div>
        <Cast txt={st.cast ? 1 : 0} />
        {party > 0 && PARTY.map(([c, x, y, r, m], j) => (
          <div key={c} style={{position: 'absolute', left: x, top: y - bob(c) - Math.abs(Math.sin(f / 12 + j)) * 8 + (1 - ease(party * 1.4 - j * 0.04)) * 700}}>
            <Ball c={c} r={r} mood={c === 'ch' && st.m !== 'happy' && speaking === 'ch' ? 'annoy' : m} acc={ACC[c]} t={f} blink={(f + j * 29) % 210 < 7} />
          </div>
        ))}
        {/* enfermera */}
        {st.nurse && !party && <div style={{position: 'absolute', left: st.nurse === 'bed' || cardNow ? 1050 : 1330, top: 800 - bob('ch') + Math.sin(f / 33) * 2}}><Ball c="ch" r={95} mood={speaking === 'ch' ? 'n' : 'closed'} acc="nurse" lx={-0.6} blink={blink} t={f} /></div>}
        {party > 0 && <PartyFx f={f} k={party} />}
        {night > 0 && <div style={{position: 'absolute', inset: 0, background: '#1b2350', opacity: night * 0.42, mixBlendMode: 'multiply'}} />}
        {night > 0 && <div style={{position: 'absolute', left: 0, top: 290, width: 560, height: 600, background: 'radial-gradient(circle at 46% 50%, rgba(255,226,150,0.35), rgba(255,226,150,0) 60%)', opacity: night}} />}
        {storm > 0 && <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: storm}} />}
      </div>
      {cardNow && CARD[cardNow] && (
        <div style={{position: 'absolute', left: 0, top: -bob(cardNow) * 0.5}}>
          <Card c={cardNow} name={CARD[cardNow][0]} msg={CARD[cardNow][1]} acc={CARD[cardNow][2]} k={cardK} t={f} />
        </div>
      )}
      {nCards > 0 && <Counter cards={nCards} vis={st.vis || 0} pop={pop(f, since(i, 'cards'))} popV={pop(f, st.vis ? since(i, 'vis') : -1)} op={ease((f - L.find((x) => x.st.cards)!.s) / 20)} />}
      {st.bub && <Bubble txt={st.bub[0]} kind={st.bub[1]} k={(f - since(i, 'bub')) / 20} />}
    </AbsoluteFill>
  );
};

const SceneAt: React.FC<{i: number; f: number}> = ({i, f}) => {
  const l = L[i], sc = l.st.sc;
  const s0 = since(i, 'sc');
  const speaking = f >= l.a && f <= l.e + 6;
  const tk = speaking ? talkOf(l, f) : 0;
  const p = Math.max(0, Math.min(1, (f - l.s) / Math.max(1, l.e - l.s)));
  if (sc === 'room') return <RoomScene i={i} f={f} />;
  if (sc === 'street') return <Street f={f} st={l.st.st || 0} p={p} talk={l.who === 'es' ? tk : 0} />;
  if (sc === 'corr') { let li = 0; for (let j = i; j > 0 && L[j - 1].st.sc === 'corr'; j--) li++; return <Corr f={f} p={p} li={li - 1} talkCh={l.who === 'ch' ? tk : 0} talkPt={l.who === 'pt' ? tk : 0} />; }
  if (sc === 'giant') { let li = 0; for (let j = i; j > 0 && L[j - 1].st.sc === 'giant'; j--) li++; return <Giant f={f} p={p} li={li} />; }
  if (sc === 'end') return <End f={f} p={Math.min(1, (f - s0) / 120)} />;
  const S = STORIES[sc];
  // p de la escena: a lo largo de toda la(s) frase(s) de la historia
  let j = i; while (j + 1 < L.length && L[j + 1].st.sc === sc) j++;
  const pp = Math.max(0, Math.min(1, (f - s0) / Math.max(1, L[j].e - s0)));
  return S ? <S p={pp} f={f} talk={tk} /> : null;
};

export const Video: React.FC<{audioOnly?: boolean}> = ({audioOnly}) => {
  const f = useCurrentFrame();
  const i = idxAt(f);
  const l = L[i];
  const s0 = since(i, 'sc');
  const fade = Math.min(1, (f - s0) / 18);
  const pj = s0 > 0 ? L.findIndex((x) => x.s - 12 >= s0) - 1 : -1;
  const shown = l.w.filter(([, t]) => t <= f + 2).length;
  const [nm, col] = NAMES[l.who] || ['', '#fff'];
  const dlgOp = l.st.sc === 'end' ? 0 : 1;
  const audio = (
    <>
      {L.map((x) => <Sequence key={x.id} from={Math.max(0, x.a)} durationInFrames={x.e - x.a + 90}><Audio src={staticFile(`hosp/vo/${x.id}.mp3`)} /></Sequence>)}
      <Audio src={staticFile('music/lib/life_of_riley.mp3')} loop volume={(fr) => { const ff = fr; const li = L[idxAt(ff)]; return li.st.party ? 0.13 : li.st.night ? 0.035 : 0.065; }} />
      {SFX.map(([fr, s, v], k) => <Sequence key={k} from={fr} durationInFrames={s === 'crowd_roar' ? 400 : 180}><Audio src={staticFile(`sfx2/${s}.wav`)} volume={v} /></Sequence>)}
    </>
  );
  if (audioOnly) return <AbsoluteFill>{audio}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {fade < 1 && pj >= 0 && <SceneAt i={pj} f={f} />}
      <AbsoluteFill style={{opacity: fade}}><SceneAt i={i} f={f} /></AbsoluteFill>
      {f >= l.s - 12 && <Dlg who={l.who} name={nm} col={col} words={l.w.map((x) => x[0])} shown={Math.max(f >= l.s ? 1 : 0, shown)} story={l.who === 'n'} op={dlgOp} />}
    </AbsoluteFill>
  );
};

// efectos: pop al llegar cada tarjeta, whoosh en cambios de escena, golpe en el choque, fiesta
const SFX: [number, string, number][] = [];
L.forEach((l, j) => {
  const p = j > 0 ? L[j - 1].st : {} as any;
  if (l.st.card && l.st.card !== p.card) SFX.push([l.s - 12, 'pop_2', 0.5]);
  if (l.st.cards && l.st.cards !== p.cards) SFX.push([l.s + 10, 'tick', 0.4]);
  if (l.st.sc !== p.sc && j > 0) SFX.push([l.s - 14, 'whoosh_2', 0.22]);
  if (l.st.st === 5 && p.st !== 5) SFX.push([l.s - 10, 'boom', 0.45]);
  if (l.st.party && !p.party) SFX.push([l.s - 10, 'crowd_roar', 0.35]);
  if (l.st.bub && !eq(l.st.bub, p.bub)) SFX.push([l.s, 'click', 0.4]);
  if (l.st.closed && !p.closed) SFX.push([l.s + 30, 'slap', 0.4]);
  if (l.st.vis && l.st.vis !== p.vis) SFX.push([l.s, 'confirm', 0.4]);
});
export const DUR = (T as any).dur as number;
