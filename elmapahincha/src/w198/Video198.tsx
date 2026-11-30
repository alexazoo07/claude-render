// 198 v3 · "Enfrenté a las 198 selecciones hasta que quedó 1" — one match per war, winner takes all
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Fonts, LILITA, RUBIK} from '../fonts';
import {INK, FaceMood} from '../v12/Atlas';
import {WCam} from '../v5/WorldLayer5';
import {SimMap, FaceOv} from './SimMap';
import {G, S, M, NM, TEAMS, TI, cellOwn, contact, faceAnchor, KILLS, cellsOfOwner, boxOfCells} from './sim3';
import {Counter, Caption, Bubble, ElimCard, Chapter, AliveGrid, BigTitle, Ranking, Ball, Flag, T, GOLD, RED, CREAM, GREEN, clamp01, easeOut, easeInOut, backOut} from './UI198';
import VO from './vo198.json';
import VO_TEXT from './vo198_text.json';

export const FPS = 60;
const F = (s: number) => Math.round(s * FPS);
const VOD = VO as Record<string, number>;
const VTX = VO_TEXT as Record<string, string>;
const vd = (id: string) => VOD[id] ?? 1.8;
const K = (i: number) => TEAMS[i].k;

// ---------------------------------------------------------------- featured matches (dialogue)
type Feat = {pre?: [string, string][]; post?: [string, string][]; pens?: boolean; cap?: [string, string?]};
const FEAT: Record<number, Feat> = {
	0: {pre: [['f0a', 'FRA']], post: [['f0b', 'CAN']], cap: ['Partido 1: Francia contra Canadá.', 'Partido 1']},
	8: {post: [['f1a', 'CHE']], cap: ['Suiza empieza: 4-2 a Austria.', 'Suiza']},
	29: {pre: [['f2a', 'EST']], post: [['f2b', 'RUS'], ['f2c', 'EST']], cap: ['Estonia contra Rusia, el país más grande del mundo.', 'Rusia']},
	33: {post: [['f3a', 'ITA'], ['f3b', 'PRT']], cap: ['Italia contra Portugal.', 'Portugal']},
	36: {pre: [['f4a', 'DEU']], post: [['f4b', 'CHE']], cap: ['Alemania, 4 Mundiales, contra Suiza.', '4 Mundiales']},
	43: {pre: [['f5a', 'URY']], post: [['f5b', 'BRA']], cap: ['El clásico: Uruguay contra Brasil.', 'Uruguay contra Brasil']},
	65: {post: [['f6a', 'ENG']], cap: ['Escocia contra Inglaterra.', 'Inglaterra']},
	67: {pre: [['f7a', 'FRA']], post: [['f7b', 'CHE']], cap: ['Suiza contra Francia.', 'Suiza']},
	72: {pre: [['f8a', 'AND']], post: [['f8b', 'ESP'], ['f8c', 'AND']], pens: true, cap: ['España contra Andorra. ¿Qué podría salir mal?', 'Andorra']},
	75: {pre: [['f9a', 'ITA']], post: [['f9b', 'CHE']], cap: ['Suiza contra Italia: su tercer campeón del mundo.', 'tercer campeón']},
	84: {pre: [['f10a', 'CHL']], post: [['f10b', 'ARG']], cap: ['Argentina contra Chile.', 'Chile']},
	93: {post: [['f11a', 'BEL'], ['f11b', 'NLD']], pens: true, cap: ['Bélgica contra Países Bajos.', 'Países Bajos']},
	108: {pre: [['f12a', 'MEX']], post: [['f12b', 'ENG']], cap: ['Inglaterra contra México.', 'México']},
	113: {pre: [['f13a', 'USA']], post: [['f13b', 'PRI']], cap: ['Puerto Rico contra Estados Unidos.', 'Puerto Rico']},
	131: {pre: [['f14a', 'CHE']], post: [['f14b', 'ENG']], cap: ['El imperio suizo contra Inglaterra.', 'imperio suizo']},
	136: {pre: [['f15a', 'ENG']], post: [['f15b', 'TUR']], pens: true, cap: ['Inglaterra contra Turquía.', 'Turquía']},
	148: {post: [['f16a', 'BGD'], ['f16b', 'IRQ']], cap: ['El imperio de Irak contra Bangladesh.', 'Bangladesh']},
	170: {pre: [['f17a', 'ROU']], post: [['f17b', 'TUR']], pens: true, cap: ['Rumanía contra el imperio turco.', 'imperio turco']},
	176: {pre: [['f18a', 'URY']], post: [['f18b', 'BEL']], cap: ['Bélgica contra Uruguay.', 'Bélgica']},
	178: {post: [['f19a', 'BEL']], cap: ['Bélgica contra Rumanía: duelo de imperios.', 'duelo de imperios']},
	186: {pre: [['f20a', 'BEL']], post: [['f20b', 'ESP']], cap: ['Partido 187: España despierta.', 'España despierta']},
	187: {post: [['f21a', 'ESP'], ['f21b', 'MAR']], cap: ['España contra Marruecos.', 'Marruecos']},
	191: {pre: [['f22a', 'COL']], post: [['f22b', 'ARG']], cap: ['Argentina contra Colombia: quedan 7.', 'quedan 7']},
	194: {pre: [['f23a', 'BRB']], post: [['f23b', 'ESP']], cap: ['Barbados... entre los 4 mejores del mundo.', 'Barbados']},
	5: {pre: [['n5a', 'DNK']], post: [['n5b', 'ISL']], cap: ['Dinamarca contra Islandia.', 'Islandia']},
	37: {pre: [['n37a', 'IND']], post: [['n37b', 'LKA']], cap: ['Sri Lanka contra la India.', 'India']},
	38: {pre: [['n38a', 'CHN']], post: [['n38b', 'VNM']], cap: ['Vietnam contra China.', 'China']},
	90: {post: [['n90a', 'NOR'], ['n90b', 'FIN']], cap: ['Noruega contra Finlandia.', 'Finlandia']},
	103: {pre: [['n103a', 'CUB']], post: [['n103b', 'MEX']], cap: ['Cuba contra México.', 'México']},
	140: {pre: [['n140a', 'JPN']], post: [['n140b', 'MNG']], cap: ['Mongolia contra Japón.', 'Mongolia']},
	142: {pre: [['n142a', 'AUS']], post: [['n142b', 'SGP']], pens: true, cap: ['Australia contra Singapur.', 'Singapur']},
	160: {post: [['n160a', 'TJK'], ['n160b', 'PAK']], cap: ['Tayikistán contra Pakistán.', 'Tayikistán']},
	195: {pre: [['f24a', 'KWT']], post: [['f24b', 'ESP']], cap: ['Semifinal: España contra Kuwait.', 'Semifinal']},
};
// one-liners during the fast stretch
const ONE: Record<number, [string, string]> = {22: ['m_vct', 'VCT'], 97: ['m_irq', 'IRQ'], 150: ['m_tur', 'TUR'], 169: ['m_tur2', 'TUR'], 182: ['m_brb', 'BRB'], 190: ['m_arg', 'ARG']};
const MCAP: Record<number, [string, string?]> = {
	5: ['Islandia elimina a Dinamarca.', 'Islandia'], 22: ['San Vicente: 4-1 a Trinidad y Tobago.', 'San Vicente'], 37: ['Sri Lanka elimina a la India.', 'Sri Lanka'], 38: ['Vietnam 4, China 1.', 'Vietnam 4'],
	55: ['Jordania ya se ha comido Oriente Medio.', 'Jordania'], 90: ['Noruega 5, Finlandia 0.', 'Noruega 5'], 97: ['Irak no para: Polonia, Islandia, Letonia...', 'Irak'], 103: ['México se come a Cuba.', 'México'],
	123: ['Suiza ya llega hasta África.', 'África'], 130: ['Suiza 7, Mauritania 2.', 'Suiza 7'], 140: ['Mongolia elimina a Japón.', 'Mongolia'], 142: ['Singapur elimina a Australia... por penaltis.', 'Singapur'],
	150: ['Turquía 7, Liechtenstein 0.', 'Turquía 7'], 163: ['Bélgica elimina a San Vicente.', 'San Vicente'], 166: ['Argentina, a Bolivia.', 'Argentina'], 169: ['Turquía ya tiene 9 selecciones.', 'Turquía'],
	172: ['Camerún gana por penaltis a la RD del Congo.', 'Camerún'], 182: ['Barbados: 4-0 a Granada.', 'Barbados'], 184: ['Argentina elimina a Ecuador.', 'Ecuador'], 190: ['Paraguay 0, Argentina 7.', 'Argentina 7'],
	192: ['España 3, Nueva Zelanda 0.', 'España 3'], 193: ['España 3, Eslovaquia 1. Quedan 5.', 'Quedan 5'],
};
const CHAP: Record<number, [number, string]> = {0: [1, 'LOS PRIMEROS PARTIDOS'], 36: [2, 'NACE EL IMPERIO SUIZO'], 100: [3, 'NADIE ESTÁ A SALVO'], 131: [4, 'CHOQUE DE IMPERIOS'], 186: [5, 'EL DESPERTAR DE ESPAÑA'], 196: [6, 'LA FINAL']};

// ---------------------------------------------------------------- segments
type MatchSeg = {t: 'match'; m: number; feat?: Feat; one?: [string, string]; T: Record<string, number>};
type Seg = {t: 'title'} | {t: 'rules'} | {t: 'thousand'} | MatchSeg | {t: 'grid'; m: number} | {t: 'top'; m: number} | {t: 'sleep'; m: number} | {t: 'final'} | {t: 'winner'} | {t: 'path'} | {t: 'rank'; page: number} | {t: 'cta'};
type SegT = Seg & {st: number; len: number; say: [string, string, number][]; caps: [string, string | undefined, number, number][]; music?: string};
const FINAL_M = NM - 1;
const PENS_S = 5.4;
const XPRE: Record<number, number> = {19: 1.0, 73: 1.4, 82: 1.1, 179: 0.8, 188: 0.6, 192: 0.9};
const build = (): SegT[] => {
	const out: SegT[] = [];
	let t = 0;
	const push = (s: Seg, d: number, say: [string, string, number][] = [], caps: SegT['caps'] = [], music?: string) => { out.push({...s, st: t, len: F(d), say, caps, music} as SegT); t += F(d); };
	push({t: 'title'}, 4.2, [['i_arg', 'ARG', 2.0]], [], 'Sneaky_Snitch');
	push({t: 'rules'}, 8.5, [], [['198 selecciones. 197 partidos. Solo una sobrevive.', 'Solo una', 0.3, 8]]);
	push({t: 'thousand'}, 7.5, [['i_fav', 'ARG', 5.0]], [['Lo simulé 1.000 veces: nadie gana ni 1 de cada 10.', 'nadie', 0.3, 7]]);
	for (let m = 0; m < FINAL_M; m++) {
		if (m === 60 || m === 140) push({t: 'grid', m}, 5);
		if (m === 100 || m === 172) push({t: 'top', m}, 5.5);
		if (m === 152) push({t: 'sleep', m}, 7.5, [['g_esp', 'ESP', 3.4]], [['Partido 152. España solo ha jugado 1 partido... y sigue viva.', 'España', 0.3, 7]]);
		const feat = FEAT[m];
		const music = m === 36 ? 'Run_Amok' : m === 131 ? 'm_tense' : m === 186 ? 'Run_Amok' : undefined;
		if (feat) {
			const Tm: Record<string, number> = {};
			let c = 0.35;
			const say: [string, string, number][] = [];
			for (const [id, k] of feat.pre ?? []) { say.push([id, k, c]); c += vd(id) + 0.15; }
			Tm.fly = Math.max(1.1, c - 0.5); Tm.rev = Tm.fly + 0.8;
			let w0 = Tm.rev + 0.25;
			if (feat.pens) { Tm.pens = Tm.rev + 0.3; w0 = Tm.pens + PENS_S - 0.3; }
			Tm.wave = w0; Tm.waveEnd = w0 + 1.5; Tm.vsOut = feat.pens ? Tm.pens : Tm.rev + 1.0; Tm.elim = Tm.waveEnd - 0.1;
			let pc = feat.pens ? w0 + 0.2 : Tm.rev + 0.45;
			for (const [id, k] of feat.post ?? []) { say.push([id, k, pc]); pc += vd(id) + 0.15; }
			const end = Math.max(Tm.elim + 2.0, Tm.waveEnd + 0.5, pc);
			const caps: SegT['caps'] = feat.cap ? [[feat.cap[0], feat.cap[1], 0.2, Math.min(Tm.rev, 3.8)]] : [];
			push({t: 'match', m, feat, T: Tm}, end, say, caps, music);
		} else {
			const one = ONE[m];
			const x = XPRE[m] ?? 0; // long camera trips: give the camera time to arrive before the kick
			const Tm = {fly: 0.2 + x, rev: 0.95 + x, wave: 1.0 + x, waveEnd: 1.8 + x};
			const say: [string, string, number][] = one ? [[one[0], one[1], 1.0 + x]] : [];
			const d = x + Math.max(m < 20 ? 2.5 : 2.3, one ? 1.0 + vd(one[0]) + 0.5 : 0);
			const cap = MCAP[m];
			push({t: 'match', m, one, T: Tm}, d, say, cap ? [[cap[0], cap[1], 0.15, Math.max(d - 0.3, 2.0)]] : [], music);
		}
	}
	push({t: 'final'}, 26, [['fz1', 'ESP', 1.2], ['fz2', 'ARG', 4.4], ['fz3', 'ESP', 12.7], ['fz4', 'ARG', 17.6], ['fz5', 'ARG', 22.2]], [], 'm_tense');
	push({t: 'winner'}, 6, [['fz6', 'ESP', 1.0]], [], 'm_triumph');
	push({t: 'path'}, 7, [], [['El camino de Argentina hasta la copa.', 'Argentina', 0.3, 6.4]]);
	push({t: 'top', m: NM}, 6, [], [['Argentina solo ganaba el 7,5 % de las veces... y aquí ganó.', '7,5 %', 0.4, 5.4]], 'Investigations');
	for (let p = 0; p < 4; p++) push({t: 'rank', page: p}, 5);
	push({t: 'cta'}, 8.5, [['end_arg', 'ARG', 0.6]], [['Escribe tu país y su puesto en los comentarios.', 'comentarios', 3.2, 5]]);
	return out;
};
export const SEGS = build();
export const TOTAL = SEGS[SEGS.length - 1].st + SEGS[SEGS.length - 1].len;
const SEG_AT = new Int32Array(TOTAL);
SEGS.forEach((s, i) => { for (let f = s.st; f < s.st + s.len; f++) SEG_AT[f] = i; });
const segAt = (f: number) => SEGS[SEG_AT[Math.max(0, Math.min(TOTAL - 1, f))]];
const isMatch = (s: SegT): s is SegT & MatchSeg => s.t === 'match';

// ---------------------------------------------------------------- camera: desired target per frame + critically damped smoothing (no overshoot, no bounce)
const WORLD: WCam = {x: 1915, y: 860, z: 0.48};
const fit = (b: [number, number, number, number], pad: number, zMin: number, zMax: number): WCam => {
	const w = Math.max(80, b[2] - b[0]) * pad, h = Math.max(50, b[3] - b[1]) * pad;
	return {x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, z: Math.max(zMin, Math.min(zMax, Math.min(1920 / w, 1080 / h)))};
};
const segTarget = (s: SegT): WCam => {
	if (isMatch(s)) {
		const c = contact(s.m);
		const feat = !!s.feat;
		const own0 = cellOwn(s.m);
		const [, , , , , , w, l] = M[s.m];
		const pts: [number, number][] = [c.from, c.pt, faceAnchor(own0, w) ?? c.from, faceAnchor(own0, l) ?? c.pt];
		const b: [number, number, number, number] = [c.lbox[0], c.lbox[1], c.lbox[2], c.lbox[3]];
		for (const p of pts) { b[0] = Math.min(b[0], p[0] - 70); b[1] = Math.min(b[1], p[1] - 70); b[2] = Math.max(b[2], p[0] + 70); b[3] = Math.max(b[3], p[1] + 70); }
		// the VS card / scoreboard cover the top of the screen: keep the action in the lower part
		const hgt = b[3] - b[1];
		b[1] -= hgt * (feat ? 0.45 : 0.3);
		if (b[2] - b[0] > 3300) return WORLD;
		return fit(b, feat ? 1.45 : 1.4, 0.48, feat ? 4.2 : 2.2);
	}
	if (s.t === 'rules') return {x: 1960, y: 560, z: 2.2};
	if (s.t === 'sleep') return fit(boxOfCells(cellsOfOwner(cellOwn(s.m), TI.ESP)), 3, 1.2, 3.2);
	return WORLD;
};
const RAW = SEGS.map(segTarget);
// smooth the targets across neighbouring segments: in the fast stretch the zoom only goes as close as the widest of the nearby matches,
// so the camera does not pump in and out every 2 seconds
const TGT: WCam[] = RAW.map((t, i) => {
	const s = SEGS[i];
	if (!(isMatch(s) && !s.feat)) return t;
	let z = t.z, sw = 0;
	for (let k = -3; k <= 3; k++) {
		const j = i + k, q = SEGS[j];
		if (!q || !(isMatch(q) && !q.feat)) continue;
		z = Math.min(z, RAW[j].z);
		const w = k === 0 ? 2 : Math.abs(k) === 1 ? 1 : 0.5;
		sw += w;
	}
	return {x: t.x, y: t.y, z: Math.max(0.48, Math.min(1.1, z))};
});
const CAM: Float32Array = (() => {
	const lead = F(0.9);
	const out = new Float32Array(TOTAL * 3);
	let x1 = TGT[0].x, y1 = TGT[0].y, z1 = Math.log(TGT[0].z), x2 = x1, y2 = y1, z2 = z1;
	const MAXPAN = 45, MAXZ = 0.010; // screen px per frame, log-zoom per frame
	for (let f = 0; f < TOTAL; f++) {
		const si = SEG_AT[Math.min(TOTAL - 1, f + lead)];
		const s = SEGS[si], tg = TGT[si];
		const u = clamp01((f + lead - s.st) / s.len);
		// the picture never freezes: steady slow push-in on every shot (and a slow drift on the panel scenes)
		const sec = (f + lead - s.st) / FPS;
		const montage = isMatch(s) && !s.feat;
		const tz = Math.log(tg.z) + (montage ? 0.07 * u : Math.min(0.28, 0.055 * sec) + 0.03 * Math.max(0, sec - 5.1));
		const tx = tg.x + (isMatch(s) || s.t === 'sleep' ? 0 : 30 * sec / tg.z);
		const a = 0.05;
		x1 += (tx - x1) * a; y1 += (tg.y - y1) * a; z1 += (tz - z1) * a;
		let dx = (x1 - x2) * a, dy = (y1 - y2) * a, dz = (z1 - z2) * a;
		const zc = Math.exp(z2);
		const sp = Math.hypot(dx, dy) * zc;
		if (sp > MAXPAN) { dx *= MAXPAN / sp; dy *= MAXPAN / sp; }
		dz = Math.max(-MAXZ, Math.min(MAXZ, dz));
		x2 += dx; y2 += dy; z2 += dz;
		out[f * 3] = x2; out[f * 3 + 1] = y2; out[f * 3 + 2] = z2;
	}
	return out;
})();
export const camAt = (f: number): WCam => { const i = Math.max(0, Math.min(TOTAL - 1, f)) * 3; return {x: CAM[i], y: CAM[i + 1], z: Math.exp(CAM[i + 2])}; };

// ---------------------------------------------------------------- overlays
const ScoreCard: React.FC<{m: number; u: number; rev: number; t0?: number}> = ({m, u, rev, t0 = 0}) => {
	const [a, b, ga, gb, pa, pb, w] = M[m];
	const shown = u >= rev;
	const pIn = easeOut((u - t0) / 8);
	const side = (i: number, right: boolean) => {
		const lost = shown && w !== i;
		return (
			<div style={{display: 'flex', alignItems: 'center', gap: 10, flexDirection: right ? 'row-reverse' : 'row', width: 330, opacity: lost ? 0.55 : 1}}>
				<Flag f={TEAMS[i].flag} w={58} r={5} grey={lost} />
				<span style={{fontFamily: LILITA, fontSize: 34, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 250}}>{TEAMS[i].es}</span>
			</div>
		);
	};
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 26, display: 'flex', justifyContent: 'center', opacity: pIn}}>
			<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
				<div style={{padding: '2px 14px', borderRadius: '10px 10px 0 0', background: GOLD, border: `3px solid ${INK}`, borderBottom: 'none', fontFamily: RUBIK, fontWeight: 800, fontSize: 17, color: INK}}>PARTIDO {m + 1} / {NM}</div>
				<div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '8px 18px', borderRadius: 16, background: 'rgba(14,16,24,0.92)', border: '3px solid rgba(255,255,255,0.9)', boxShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>
					{side(a, false)}
					<div style={{width: 124, height: 58, borderRadius: 12, background: shown ? CREAM : '#2A2E3C', border: `3px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${shown ? 1 + 0.2 * Math.max(0, 1 - (u - rev) / 12) : 1})`}}>
						<span style={{fontFamily: LILITA, fontSize: 40, color: shown ? INK : 'rgba(255,255,255,0.6)'}}>{shown ? `${ga}-${gb}` : 'VS'}</span>
					</div>
					{side(b, true)}
				</div>
				<div style={{height: 30, marginTop: 4}}>{shown && pa >= 0 && <div style={{padding: '2px 12px', borderRadius: 8, background: CREAM, border: `3px solid ${INK}`, fontFamily: RUBIK, fontWeight: 800, fontSize: 18, color: INK}}>PENALTIS {pa}-{pb}</div>}</div>
			</div>
		</div>
	);
};
const VSBig: React.FC<{m: number; u: number; rev: number; out: number; moods: [FaceMood, FaceMood]}> = ({m, u, rev, out, moods}) => {
	const [a, b, ga, gb] = M[m];
	const pIn = easeOut(u / 14), pOut = easeInOut((u - out) / 16);
	const sc = u - rev;
	const side = (i: number, d: number, mood: FaceMood, g: number) => (
		<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, transform: `translateX(${(1 - easeOut((u - 2) / 18)) * d * 500}px)`}}>
			<Ball k={K(i)} d={180} mood={mood} />
			<T size={46}>{TEAMS[i].es}</T>
			<div style={{padding: '2px 12px', borderRadius: 10, background: '#fff', border: `4px solid ${INK}`, fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: INK}}>Elo {TEAMS[i].elo}</div>
			<div style={{height: 120, display: 'flex', alignItems: 'center'}}>{sc >= 0 && <div style={{transform: `scale(${backOut(sc / 12)})`}}><T size={110} color={GOLD}>{g}</T></div>}</div>
		</div>
	);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 70, opacity: pIn * (1 - pOut)}}>
			{side(a, -1, moods[0], ga)}
			<div style={{marginTop: 34, width: 130, height: 130, borderRadius: '50%', background: GOLD, border: `7px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${easeOut((u - 8) / 14)}) rotate(-8deg)`, fontFamily: LILITA, fontSize: 62, color: INK, boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>VS</div>
			{side(b, 1, moods[1], gb)}
		</div>
	);
};
// penalty shootout: alternate kicks, each result stays on screen
// [winner kicks, loser kicks]: the loser misses spread out, so the result lands on the last kicks
const pensSeq = (pa: number, pb: number): [boolean[], boolean[]] => {
	const hi = Math.max(pa, pb), lo = Math.min(pa, pb);
	const n = Math.max(5, hi);
	const Wn = Array.from({length: n}, (_, i) => i < hi);
	const Ln = Array.from({length: n}, () => true);
	let miss = n - lo;
	for (let i = 1; i < n && miss > 0; i += 2) { Ln[i] = false; miss--; }
	for (let i = n - 1; i >= 0 && miss > 0; i--) if (Ln[i]) { Ln[i] = false; miss--; }
	return [Wn, Ln];
};
const PENS_LEN = F(PENS_S);
const pensKickFrames = (m: number) => { const [, , , , pa, pb] = M[m]; const [A] = pensSeq(pa, pb); const n = A.length * 2; const per = (PENS_LEN - F(1.2)) / n; return Array.from({length: n}, (_, j) => Math.round(F(0.6) + j * per)); };
const Pens: React.FC<{m: number; u: number}> = ({m, u}) => {
	const [a, b, , , pa, pb] = M[m];
	// the side with more goals is the winner of the shootout
	const [S1, S2] = pensSeq(pa, pb);
	const A = pa > pb ? S1 : S2, Bq = pa > pb ? S2 : S1;
	const per = (PENS_LEN - F(1.2)) / (A.length * 2);
	const pIn = backOut(u / 14), pOut = easeInOut((u - PENS_LEN + 12) / 12);
	const row = (i: number, seq: boolean[], off: number) => {
		let goals = 0;
		return (
			<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
				<Flag f={TEAMS[i].flag} w={64} r={5} />
				<span style={{width: 230, fontFamily: LILITA, fontSize: 36, color: '#fff'}}>{TEAMS[i].es}</span>
				{seq.map((g, j) => {
					const k = F(0.6) + (j * 2 + off) * per;
					const done = u >= k;
					if (done && g) goals++;
					return <div key={j} style={{width: 46, height: 46, borderRadius: 23, border: `4px solid ${INK}`, background: !done ? 'rgba(255,255,255,0.15)' : g ? GREEN : RED, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${done ? backOut((u - k) / 8) : 1})`, fontFamily: LILITA, fontSize: 26, color: '#fff'}}>{done ? (g ? '✓' : '✗') : ''}</div>;
				})}
				<span style={{marginLeft: 10, width: 50, fontFamily: LILITA, fontSize: 48, color: GOLD}}>{goals}</span>
			</div>
		);
	};
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: 1 - pOut, transform: `scale(${pIn})`}}>
			<div style={{padding: '14px 26px', borderRadius: 22, background: 'rgba(16,18,26,0.94)', border: '5px solid #fff', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column', gap: 10}}>
				<div style={{textAlign: 'center'}}><T size={44} color={GOLD}>PENALTIS</T></div>
				{row(a, A, 0)}
				{row(b, Bq, 1)}
			</div>
		</div>
	);
};
// on-map shot and impact
const Shot: React.FC<{from: [number, number]; to: [number, number]; p: number; z: number}> = ({from, to, p, z}) => {
	const L = Math.hypot(to[0] - from[0], to[1] - from[1]);
	const cx = (from[0] + to[0]) / 2, cy = (from[1] + to[1]) / 2 - Math.max(40 / z, L * 0.45);
	const bz = (t: number) => [(1 - t) ** 2 * from[0] + 2 * (1 - t) * t * cx + t * t * to[0], (1 - t) ** 2 * from[1] + 2 * (1 - t) * t * cy + t * t * to[1]];
	const pts: string[] = [];
	for (let i = 0; i <= 18; i++) { const t = Math.max(0, p - 0.5) + (p - Math.max(0, p - 0.5)) * (i / 18); const [x, y] = bz(t); pts.push(`${x.toFixed(1)},${y.toFixed(1)}`); }
	const [bx, by] = bz(p);
	const r = 18 / z;
	return (
		<g>
			<polyline points={pts.join(' ')} fill="none" stroke={INK} strokeWidth={7 / z} strokeLinecap="round" opacity={0.45} />
			<polyline points={pts.join(' ')} fill="none" stroke="#fff" strokeWidth={3.6 / z} strokeLinecap="round" strokeDasharray={`${9 / z} ${7 / z}`} />
			<ellipse cx={to[0]} cy={to[1]} rx={r * 1.2 * p} ry={r * 0.45 * p} fill="#000" opacity={0.25} />
			<image href={staticFile('emoji/26bd.svg')} x={bx - r} y={by - r} width={2 * r} height={2 * r} transform={`rotate(${p * 540} ${bx} ${by})`} />
		</g>
	);
};
const Impact: React.FC<{at: [number, number]; a: number; z: number}> = ({at, a, z}) => {
	const sc = 1 / z;
	return (
		<g opacity={1 - clamp01((a - 0.6) / 0.4)}>
			<circle cx={at[0]} cy={at[1]} r={(14 + a * 70) * sc} fill="none" stroke="#fff" strokeWidth={6 * sc * (1 - a)} />
			{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const an = (i / 8) * Math.PI * 2; const rr = (10 + a * 56) * sc; return <circle key={i} cx={at[0] + Math.cos(an) * rr} cy={at[1] + Math.sin(an) * rr} r={5 * sc * (1 - a)} fill={i % 2 ? GOLD : '#fff'} stroke={INK} strokeWidth={1.4 * sc} />; })}
		</g>
	);
};
const Status: React.FC<{m: number; p: number; end?: boolean}> = ({m, p, end}) => (
	<div style={{position: 'absolute', right: 34, top: 30, transform: `translateY(${(1 - easeOut(p)) * -120}px)`, display: 'flex', alignItems: 'center', gap: 12, padding: '8px 18px', borderRadius: 14, background: 'rgba(14,16,24,0.9)', border: '3px solid rgba(255,255,255,0.85)', boxShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>
		<span style={{width: 13, height: 13, borderRadius: 7, background: end ? GOLD : '#3DDC84'}} />
		<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 17, letterSpacing: 1.2, color: end ? GOLD : '#3DDC84'}}>{end ? 'TERMINADA' : 'JUGADOS'}</span>
		<span style={{fontFamily: LILITA, fontSize: 26, color: '#fff'}}>{Math.min(m, NM)}/{NM}</span>
		<span style={{fontFamily: RUBIK, fontWeight: 600, fontSize: 15, color: 'rgba(255,255,255,0.55)'}}>PARTIDA 1 · SEMILLA {S.seed}</span>
	</div>
);
const Results: React.FC<{done: number; f: number}> = ({done, f}) => {
	const rows: number[] = [];
	for (let m = done - 1; m >= Math.max(0, done - 4); m--) rows.push(m);
	return (
		<div style={{position: 'absolute', right: 34, top: 96, width: 330, display: 'flex', flexDirection: 'column', gap: 7}}>
			{rows.map((m, i) => {
				const [a, b, ga, gb, pa, pb, , l] = M[m];
				const sl = easeOut((f - DONE_AT[m]) / 14);
				return (
					<div key={m} style={{display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px', borderRadius: 12, background: 'rgba(255,247,230,0.95)', border: `3px solid ${INK}`, boxShadow: '0 4px 0 rgba(0,0,0,0.3)', transform: `translateX(${(1 - sl) * 380}px)`, opacity: 1 - i * 0.13}}>
						<Flag f={TEAMS[a].flag} w={34} r={3} grey={l === a} />
						<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 16, color: l === a ? '#9A9282' : INK, width: 46}}>{K(a)}</span>
						<span style={{fontFamily: LILITA, fontSize: 22, color: INK, flex: 1, textAlign: 'center'}}>{ga}-{gb}{pa >= 0 ? <span style={{fontSize: 14}}> ({pa}-{pb})</span> : null}</span>
						<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 16, color: l === b ? '#9A9282' : INK, width: 46, textAlign: 'right'}}>{K(b)}</span>
						<Flag f={TEAMS[b].flag} w={34} r={3} grey={l === b} />
					</div>
				);
			})}
		</div>
	);
};
const TopKills: React.FC<{u: number; len: number; m: number}> = ({u, len, m}) => {
	const k = KILLS(m);
	const rows = [...k.entries()].sort((x, y) => y[1] - x[1]).slice(0, 8);
	const max = rows[0]?.[1] ?? 1;
	const pIn = backOut(u / 14), pOut = easeInOut((u - len + 12) / 12);
	return (
		<div style={{position: 'absolute', left: 440, top: 140, width: 1040, transform: `translateY(${(1 - pIn) * 600 + pOut * 700}px)`}}>
			<div style={{borderRadius: 24, background: CREAM, border: `5px solid ${INK}`, boxShadow: '0 12px 0 rgba(0,0,0,0.35)', padding: '16px 26px 20px'}}>
				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6}}>
					<span style={{fontFamily: LILITA, fontSize: 46, color: INK}}>{m >= NM ? 'LOS QUE MÁS ELIMINARON' : 'LOS GRANDES CONQUISTADORES'}</span>
					<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: '#6B6250'}}>{m >= NM ? 'TODA LA PARTIDA' : `TRAS ${m} PARTIDOS`}</span>
				</div>
				{rows.map(([t, n], i) => {
					const a = easeOut((u - 12 - i * 6) / 14);
					return (
						<div key={t} style={{display: 'flex', alignItems: 'center', gap: 12, opacity: a, marginTop: 7}}>
							<span style={{width: 40, fontFamily: LILITA, fontSize: 28, color: INK, textAlign: 'right'}}>{i + 1}º</span>
							<Ball k={K(t)} d={46} mood={i === 0 ? 'smug' : 'neutral'} />
							<span style={{width: 250, fontFamily: RUBIK, fontWeight: 800, fontSize: 25, color: INK}}>{TEAMS[t].es}</span>
							<div style={{height: 28, width: Math.max(10, (n / max) * 400 * easeOut((u - 18 - i * 6) / 26)), borderRadius: 8, background: i === 0 ? GOLD : '#4C8DFF', border: `3px solid ${INK}`}} />
							<span style={{fontFamily: LILITA, fontSize: 28, color: INK}}>{n} {n === 1 ? 'eliminada' : 'eliminadas'}</span>
						</div>
					);
				})}
			</div>
		</div>
	);
};
// the final: a real match on a pitch, minute by minute
const GOALS: [number, number][] = [[23, 0], [57, 1], [89, 1]]; // minute, side (0 = Spain, 1 = Argentina)
const P0 = F(6.5), P1 = F(19.5);
const goalAt = (mi: number) => P0 + Math.round((mi / 90) * (P1 - P0));
const FinalPitch: React.FC<{u: number; len: number}> = ({u, len}) => {
	const pIn = easeOut(u / 20), pOut = easeInOut((u - len + 20) / 20);
	const minute = Math.max(0, Math.min(90, ((u - P0) / (P1 - P0)) * 90));
	const goalsNow = GOALS.filter(([mi]) => u >= goalAt(mi));
	const sE = goalsNow.filter((g) => g[1] === 0).length, sA = goalsNow.filter((g) => g[1] === 1).length;
	const last = goalsNow[goalsNow.length - 1];
	const gAge = last ? u - goalAt(last[0]) : -1;
	// the ball wanders and heads into the right goal just before each goal
	const next = GOALS.find(([mi]) => goalAt(mi) > u);
	const tt = u / 60;
	let bx = 960 + Math.sin(tt * 1.3) * 260 + Math.sin(tt * 2.1) * 80, by = 590 + Math.cos(tt * 1.5) * 140;
	if (next) { const k = clamp01(1 - (goalAt(next[0]) - u) / 45); const gx = next[1] === 0 ? 1650 : 270; bx += (gx - bx) * easeInOut(k); by += (590 - by) * easeInOut(k); }
	if (last && gAge >= 0 && gAge < 40) { const gx = last[1] === 0 ? 1650 : 270; bx = gx; by = 590; }
	const W0 = 240, W1 = 1680, H0 = 360, H1 = 820;
	return (
		<AbsoluteFill style={{opacity: pIn * (1 - pOut)}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(5,10,22,0.55), rgba(5,10,22,0.88))'}} />
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<defs><pattern id="grass198" width="120" height="460" patternUnits="userSpaceOnUse"><rect width="60" height="460" fill="#3FA34D" /><rect x="60" width="60" height="460" fill="#37964A" /></pattern></defs>
				<rect x={W0 - 30} y={H0 - 30} width={W1 - W0 + 60} height={H1 - H0 + 60} rx={30} fill="#2B7A3A" stroke={INK} strokeWidth={8} />
				<rect x={W0} y={H0} width={W1 - W0} height={H1 - H0} fill="url(#grass198)" />
				<g fill="none" stroke="#fff" strokeWidth={5} opacity={0.9}>
					<rect x={W0} y={H0} width={W1 - W0} height={H1 - H0} />
					<line x1={960} y1={H0} x2={960} y2={H1} />
					<circle cx={960} cy={590} r={80} />
					<rect x={W0} y={470} width={150} height={240} />
					<rect x={W1 - 150} y={470} width={150} height={240} />
				</g>
				<rect x={W0 - 26} y={540} width={26} height={100} fill="#fff" stroke={INK} strokeWidth={4} />
				<rect x={W1} y={540} width={26} height={100} fill="#fff" stroke={INK} strokeWidth={4} />
				<ellipse cx={bx} cy={by + 20} rx={20} ry={7} fill="#000" opacity={0.25} />
				<image href={staticFile('emoji/26bd.svg')} x={bx - 22} y={by - 22} width={44} height={44} transform={`rotate(${u * 8} ${bx} ${by})`} />
			</svg>
			<div style={{position: 'absolute', left: 330, top: 470, transform: `translateY(${Math.sin(u / 14) * 8}px)`}}><Ball k="ESP" d={210} mood={sA > sE ? 'worried' : sE > sA ? 'happy' : 'angry'} look={[1, 0]} /></div>
			<div style={{position: 'absolute', left: 1380, top: 470, transform: `translateY(${Math.cos(u / 13) * 8}px)`}}><Ball k="ARG" d={210} mood={sA > sE ? 'happy' : 'angry'} look={[-1, 0]} /></div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '10px 26px', borderRadius: 20, background: 'rgba(14,16,24,0.95)', border: '4px solid #fff', boxShadow: '0 8px 0 rgba(0,0,0,0.4)'}}>
					<Flag f="es" w={78} r={6} /><T size={52}>ESPAÑA</T>
					<div style={{width: 160, height: 76, borderRadius: 14, background: CREAM, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: LILITA, fontSize: 56, color: INK}}>{sE}-{sA}</div>
					<T size={52}>ARGENTINA</T><Flag f="ar" w={78} r={6} />
					<div style={{marginLeft: 10, padding: '4px 14px', borderRadius: 12, background: GOLD, border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 40, color: INK, minWidth: 92, textAlign: 'center'}}>{Math.floor(minute)}'</div>
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 46, display: 'flex', justifyContent: 'center'}}><T size={44} color={GOLD}>LA FINAL · PARTIDO {NM}</T></div>
			{last && gAge >= 0 && gAge < F(2.2) && (
				<div style={{position: 'absolute', left: 0, right: 0, top: 400, display: 'flex', justifyContent: 'center', opacity: 1 - clamp01((gAge - F(1.8)) / 24)}}>
					<div style={{transform: `scale(${easeOut(gAge / 12)}) rotate(-4deg)`}}><T size={170} color={last[1] === 0 ? '#FF4D5E' : '#74ACDF'}>¡GOOOL!</T></div>
				</div>
			)}
		</AbsoluteFill>
	);
};
const Winner: React.FC<{u: number; len: number}> = ({u, len}) => {
	const pOut = easeInOut((u - len + 14) / 14);
	return (
		<AbsoluteFill style={{opacity: 1 - pOut}}>
			{Array.from({length: 80}, (_, i) => { const x = (i * 137.5) % 1920, sp = 4 + (i % 7), y = -40 + ((u * sp + i * 53) % 1200); return <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, background: i % 3 === 0 ? '#74ACDF' : i % 3 === 1 ? '#fff' : GOLD, transform: `rotate(${u * 6 + i * 40}deg)`, border: `2px solid ${INK}`}} />; })}
			<div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
				<div style={{transform: `scale(${easeOut(u / 16)})`}}><Ball k="ARG" d={300} mood="love" /></div>
				<div style={{transform: `scale(${easeOut((u - 10) / 16)}) rotate(-2deg)`}}><T size={120} color={GOLD}>¡ARGENTINA GANA!</T></div>
				<div style={{transform: `scale(${easeOut((u - 20) / 16)})`, padding: '6px 24px', borderRadius: 14, background: CREAM, border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: 40, color: INK}}>198 → 1 · {NM} PARTIDOS</div>
			</div>
		</AbsoluteFill>
	);
};
const Path: React.FC<{u: number; len: number}> = ({u, len}) => {
	const wins = M.map((m, i) => ({m, i})).filter((x) => x.m[6] === TI.ARG);
	const pIn = easeOut(u / 14), pOut = easeInOut((u - len + 12) / 12);
	const w = Math.min(170, Math.floor(1700 / wins.length) - 30);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: pIn * (1 - pOut)}}>
			<T size={64} color={GOLD}>EL CAMINO DEL CAMPEÓN</T>
			<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
				{wins.map(({m, i}, j) => {
					const a = easeOut((u - 16 - j * 9) / 12);
					const l = m[7];
					const sc = m[6] === m[0] ? `${m[2]}-${m[3]}` : `${m[3]}-${m[2]}`;
					return (
						<div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>
							<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '12px 10px', borderRadius: 18, background: CREAM, border: `4px solid ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,0.35)', width: w}}>
								<Ball k={K(l)} d={Math.min(96, w - 30)} mood="sad" />
								<span style={{fontFamily: RUBIK, fontWeight: 800, fontSize: 20, color: INK, textAlign: 'center', lineHeight: 1.1}}>{TEAMS[l].es}</span>
								<span style={{fontFamily: LILITA, fontSize: 34, color: INK}}>{sc}</span>
								<span style={{fontFamily: RUBIK, fontWeight: 700, fontSize: 15, color: '#6B6250'}}>partido {i + 1}</span>
							</div>
							{j < wins.length - 1 && <T size={40} color="#fff">›</T>}
						</div>
					);
				})}
			</div>
		</div>
	);
};
const Rules: React.FC<{u: number; len: number}> = ({u, len}) => {
	const rows: [string, string][] = [['1f5fa', '198 selecciones en el mapa'], ['26bd', 'Cada pelea es UN partido contra un vecino'], ['1f3c6', 'Quien gana se queda TODO su territorio'], ['1f4ca', 'Fuerza = ranking Elo real · empate = penaltis']];
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
			{rows.map(([ic, tx], i) => {
				const st = 6 + i * F(1.4);
				const a = easeOut((u - st) / 12), out = clamp01((u - len + 10) / 10);
				return (
					<div key={i} style={{transform: `scale(${0.85 + 0.15 * a}) translateY(${(1 - a) * 20 - out * 20}px)`, opacity: a * (1 - out), display: 'flex', alignItems: 'center', gap: 14, padding: '10px 26px 10px 12px', borderRadius: 18, background: CREAM, border: `5px solid ${INK}`, boxShadow: '0 7px 0 rgba(0,0,0,0.35)'}}>
						<span style={{width: 52, height: 52, borderRadius: 26, background: i === 2 ? '#C8102E' : GOLD, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile(`emoji/${ic}.svg`)} style={{width: 30, height: 30}} /></span>
						<span style={{fontFamily: LILITA, fontSize: 40, color: i === 2 ? '#C8102E' : INK}}>{tx}</span>
					</div>
				);
			})}
		</div>
	);
};
const WCOL: Record<string, string> = {ARG: '#74ACDF', ESP: '#E8394A', ENG: '#F2F2F2', PRT: '#1E7A3C', AUS: '#FFCD00', JPN: '#FF8FA3', MAR: '#0F7A3C', BEL: '#222'};
const Thousand: React.FC<{u: number; len: number}> = ({u, len}) => {
	const st = S.stats;
	const top = st.wins.slice(0, 6);
	const cells: string[] = [];
	for (const [k, c] of st.wins) for (let i = 0; i < c; i++) cells.push(k);
	const shown = Math.floor(st.n * easeInOut((u - 14) / 110));
	const pIn = easeOut(u / 16), pOut = easeInOut((u - len + 12) / 12);
	return (
		<div style={{position: 'absolute', left: 230, top: 150, width: 1460, transform: `translateY(${(1 - pIn) * 600 + pOut * 700}px)`}}>
			<div style={{borderRadius: 24, background: CREAM, border: `5px solid ${INK}`, boxShadow: '0 12px 0 rgba(0,0,0,0.35)', padding: '16px 24px 20px'}}>
				<div style={{fontFamily: LILITA, fontSize: 50, color: INK}}>1.000 PARTIDAS: ¿QUIÉN GANA?</div>
				<div style={{display: 'flex', gap: 24, marginTop: 10}}>
					<div style={{display: 'grid', gridTemplateColumns: 'repeat(40, 17px)', gap: 3}}>
						{cells.slice(0, st.n).map((k, i) => <div key={i} style={{width: 17, height: 17, borderRadius: 4, background: i < shown ? (WCOL[k] ?? '#B9B1A0') : '#E4DCC8', border: `1.5px solid ${i < shown && WCOL[k] ? INK : 'transparent'}`}} />)}
					</div>
					<div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 9}}>
						{top.map(([k, c], i) => { const a = easeOut((u - 70 - i * 10) / 14); return (
							<div key={k} style={{display: 'flex', alignItems: 'center', gap: 10, opacity: a, padding: '5px 10px', borderRadius: 12, background: k === 'ARG' ? '#E3F1FF' : '#fff', border: `3px solid ${INK}`}}>
								<span style={{width: 16, height: 16, borderRadius: 4, background: WCOL[k] ?? '#B9B1A0', border: `2px solid ${INK}`}} />
								<Flag f={TEAMS[TI[k]].flag} w={44} r={3} />
								<span style={{flex: 1, fontFamily: RUBIK, fontWeight: 800, fontSize: 24, color: INK}}>{TEAMS[TI[k]].es}</span>
								<span style={{fontFamily: LILITA, fontSize: 32, color: INK}}>{(c / st.n * 100).toFixed(1).replace('.', ',')} %</span>
							</div>); })}
					</div>
				</div>
			</div>
		</div>
	);
};
const Cta: React.FC<{u: number}> = ({u}) => {
	const click = u > F(4.6);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
			<div style={{transform: `scale(${easeOut(u / 16) * (click && u < F(4.9) ? 0.94 : 1)})`, padding: '10px 30px', borderRadius: 18, background: click ? '#5A5F6E' : '#C8102E', border: `6px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,0.4)'}}><T size={64}>{click ? '✔ SUSCRITO' : 'SUSCRÍBETE'}</T></div>
			<div style={{transform: `scale(${easeOut((u - 12) / 16)})`, padding: '8px 22px', borderRadius: 14, background: CREAM, border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: 40, color: INK}}>¿Qué simulación quieres en el próximo vídeo?</div>
		</div>
	);
};

// ---------------------------------------------------------------- per-frame state
const FINAL_WAVE: [number, number] = [F(24.2), F(25.8)];
const DONE_AT = new Int32Array(NM).fill(1 << 30);
for (const s of SEGS) if (isMatch(s)) DONE_AT[s.m] = s.st + F(s.T.waveEnd);
const finalSeg = SEGS.find((s) => s.t === 'final')!;
DONE_AT[FINAL_M] = finalSeg.st + FINAL_WAVE[1];
const doneBy = (f: number) => { let n = 0; while (n < NM && DONE_AT[n] <= f) n++; return n; };

export const Video198: React.FC = () => {
	const f = useCurrentFrame();
	const s = segAt(f);
	const u = f - s.st;
	const cam = camAt(f);
	const done = doneBy(f);
	let own = cellOwn(done);
	let fresh: number[] = [];
	let running = -1;
	let ws = 0, we = 1;
	if (isMatch(s) && done === s.m) { running = s.m; ws = F(s.T.wave); we = F(s.T.waveEnd); }
	if (s.t === 'final' && done === FINAL_M) { running = FINAL_M; ws = FINAL_WAVE[0]; we = FINAL_WAVE[1]; }
	let wp = 0;
	if (running >= 0) {
		const c = contact(running);
		wp = clamp01((u - ws) / Math.max(1, we - ws));
		if (wp > 0) {
			const n = Math.floor(easeInOut(wp) * c.order.length);
			own = own.slice();
			const w = M[running][6];
			for (let i = 0; i < n; i++) own[c.order[i]] = w;
			fresh = c.order.slice(Math.max(0, n - Math.ceil(c.order.length * 0.12) - 1), n);
		}
	}
	// faces: the two playing teams are big and look at each other
	const faceOv: Record<string, FaceOv> = {};
	if (isMatch(s) && running === s.m) {
		const [a, b, , , , , w] = M[s.m];
		const after = u >= F(s.T.rev);
		const ca = faceAnchor(own, a), cb = faceAnchor(own, b);
		const look = (p: [number, number] | null, q: [number, number] | null): [number, number] | undefined => { if (!p || !q) return undefined; const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
		faceOv[K(a)] = {size: 1.5, mood: after ? (w === a ? 'happy' : 'shock') : 'angry', look: look(ca, cb)};
		faceOv[K(b)] = {size: 1.5, mood: after ? (w === b ? 'happy' : 'shock') : 'angry', look: look(cb, ca)};
	}
	if (s.t === 'sleep') faceOv.ESP = {size: 1.8, mood: 'cool'};
	if (s.t === 'winner' || s.t === 'path' || s.t === 'cta') faceOv.ARG = {size: 1.4, mood: 'happy'};
	for (const [id, k, at] of s.say) {
		const st = F(at), en = st + F(vd(id));
		if (u >= st && u < en) faceOv[k] = {...(faceOv[k] ?? {mood: 'happy'}), size: Math.max(1.5, faceOv[k]?.size ?? 1), talk: 0.5 + 0.5 * Math.sin(u * 0.9)};
	}
	let mapTop: React.ReactNode = null;
	if (isMatch(s) && running === s.m) {
		const c = contact(s.m);
		const fl = F(s.T.fly), rv = F(s.T.rev);
		const p = clamp01((u - fl) / Math.max(1, rv - fl));
		mapTop = (
			<g>
				{u >= fl && u < rv && <Shot from={c.from} to={c.pt} p={easeInOut(p)} z={cam.z} />}
				{u >= rv && u < rv + F(0.9) && <Impact at={c.pt} a={(u - rv) / F(0.9)} z={cam.z} />}
			</g>
		);
	}
	const stamps: React.ReactNode[] = [];
	for (let m = Math.max(0, done - 3); m < done; m++) {
		const age = f - DONE_AT[m];
		if (age < 0 || age > 55) continue;
		const xy = G.cap[K(M[m][7])]?.xy;
		if (!xy) continue;
		const sc = (1 + 0.6 * Math.max(0, 1 - age / 8)) / cam.z;
		stamps.push(
			<g key={m} transform={`translate(${xy[0]} ${xy[1]}) scale(${sc}) rotate(-12)`} opacity={clamp01(age / 4) * (1 - clamp01((age - 40) / 15))}>
				<rect x={-78} y={-30} width={156} height={56} rx={12} fill="#fff" fillOpacity={0.88} stroke="#C8102E" strokeWidth={7} />
				<text x={0} y={14} textAnchor="middle" fill="#C8102E" style={{fontFamily: LILITA, fontSize: 40}}>¡FUERA!</text>
			</g>,
		);
	}
	const panel = s.t === 'grid' || s.t === 'top' || s.t === 'thousand' || s.t === 'rank' || s.t === 'path';
	const dim = panel ? 0.22 * clamp01(u / 14) * (1 - clamp01((u - s.len + 14) / 14)) : 0;
	const alive = 198 - done;
	const lastL = done > 0 ? M[done - 1][7] : undefined;
	const flash = done > 0 ? Math.max(0, 1 - (f - DONE_AT[done - 1]) / 24) : 0;
	const hudP = clamp01((f - 20) / 20);
	const finalPitch = s.t === 'final' && u >= F(2.6) && u < F(24.2);
	const ended = s.t === 'winner' || s.t === 'path' || s.t === 'rank' || s.t === 'cta' || (s.t === 'top' && s.m >= NM);
	return (
		<AbsoluteFill style={{background: '#2A72BA'}}>
			<Fonts />
			<SimMap cam={cam} own={own} faceOv={faceOv} hl={s.t === 'sleep' ? ['ESP'] : undefined} dim={dim} top={
				<g>
					{fresh.length > 0 && <path d={fresh.map((c) => G.cells[c].d).join('')} fill="#fff" opacity={0.4 * (1 - wp * 0.6)} />}
					{mapTop}
					{stamps}
				</g>
			} />
			{!finalPitch && <Counter alive={alive} last={lastL} flash={flash} p={hudP} />}
			{!finalPitch && <Status m={done} p={hudP} end={ended} />}
			{isMatch(s) && <Results done={done} f={f} />}
			{isMatch(s) && (!s.feat || u >= F(s.T.vsOut) - 8) && <ScoreCard m={s.m} u={u} rev={F(s.T.rev)} t0={s.feat ? F(s.T.vsOut) - 8 : 0} />}
			{isMatch(s) && s.feat && (
				<>
					<VSBig m={s.m} u={u} rev={F(s.T.rev)} out={F(s.T.vsOut)} moods={[faceOv[K(M[s.m][0])]?.mood ?? 'angry', faceOv[K(M[s.m][1])]?.mood ?? 'angry']} />
					{s.feat.pens && u >= F(s.T.pens) && u < F(s.T.pens) + PENS_LEN && <Pens m={s.m} u={u - F(s.T.pens)} />}
					{u >= F(s.T.elim) && u < s.len && (() => { const [a, b, ga, gb, pa, pb, w, l] = M[s.m]; return <ElimCard l={l} w={w} place={198 - s.m} score={`${K(a)} ${ga}-${gb} ${K(b)}${pa >= 0 ? ` (${pa}-${pb} pen.)` : ''}`} days={s.m + 1} u={u - F(s.T.elim)} dur={s.len - F(s.T.elim)} />; })()}
				</>
			)}
			{isMatch(s) && CHAP[s.m] && u < F(2.4) && <Chapter n={CHAP[s.m][0]} title={CHAP[s.m][1]} u={u} dur={F(2.4)} />}
			{s.t === 'final' && u < F(2.8) && <Chapter n={CHAP[FINAL_M][0]} title={CHAP[FINAL_M][1]} u={u} dur={F(2.8)} />}
			{s.t === 'title' && <BigTitle u={u} dur={s.len} />}
			{s.t === 'rules' && <Rules u={u} len={s.len} />}
			{s.t === 'thousand' && <Thousand u={u} len={s.len} />}
			{s.t === 'grid' && <AliveGrid u={u} dur={s.len} dead={new Set(M.slice(0, s.m).map((x) => x[7]))} alive={198 - s.m} />}
			{s.t === 'top' && <TopKills u={u} len={s.len} m={s.m} />}
			{s.t === 'final' && u >= F(2.6) && u < F(24.2) && <FinalPitch u={u - F(2.6)} len={F(21.6)} />}
			{s.t === 'winner' && <Winner u={u} len={s.len} />}
			{s.t === 'path' && <Path u={u} len={s.len} />}
			{s.t === 'rank' && <Ranking u={u} dur={s.len} page={s.page} />}
			{s.t === 'cta' && <Cta u={u} />}
			{s.caps.map(([text, hl, at, du], j) => { const st = F(at), len = F(du); if (u < st || u > st + len) return null; return <Caption key={j} text={text} hl={hl} u={u - st} dur={len} />; })}
			{s.say.map(([id, k, at]) => {
				const st = F(at), en = st + F(vd(id)) + 10;
				if (u < st || u > en) return null;
				let x: number, y: number;
				if (s.t === 'final') { x = k === 'ESP' ? 470 : 1440; y = 470; }
				else if (isMatch(s) && s.feat && u < F(s.T.vsOut)) { const left = k === K(M[s.m][0]); x = left ? 720 : 1200; y = 160; }
				else { const p = faceAnchor(own, TI[k]) ?? G.cap[k]?.xy ?? [cam.x, cam.y]; x = 960 + (p[0] - cam.x) * cam.z; y = 540 + (p[1] - cam.y) * cam.z - 30; }
				const pIn = easeOut((u - st) / 8), pOut = clamp01((u - en + 8) / 8);
				return <Bubble key={id} x={x} y={y} text={VTX[id] ?? ''} p={pIn * (1 - pOut)} />;
			})}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- audio cues (frames)
export const v198Cues = () => {
	const sfx: [number, string, number][] = [];
	const music: [number, string][] = [];
	for (const s of SEGS) {
		if (s.music) music.push([s.st, s.music]);
		for (const [id, , at] of s.say) sfx.push([s.st + F(at), 'VO:' + id, 1]);
		if (isMatch(s)) {
			if (s.feat) {
				sfx.push([s.st, 'sfx2/WhooshMedium_03', 0.3]);
				sfx.push([s.st + F(s.T.fly), 'kick', 0.4]);
				sfx.push([s.st + F(s.T.rev), 'crowd_roar', 0.3]);
				if (s.feat.pens) for (const k of pensKickFrames(s.m)) sfx.push([s.st + F(s.T.pens) + k, 'kick', 0.22]);
				sfx.push([s.st + F(s.T.elim) + 34, 'slap', 0.3]);
			} else sfx.push([s.st + F(s.T.rev), 'kick', 0.15]);
			if (CHAP[s.m]) sfx.push([s.st + 4, 'bong', 0.3]);
		}
		if (s.t === 'grid' || s.t === 'top') sfx.push([s.st, 'sfx2/WhooshMedium_01', 0.3]);
		if (s.t === 'title') sfx.push([s.st, 'boom', 0.4]);
		if (s.t === 'final') { sfx.push([s.st + 4, 'bong', 0.3]); sfx.push([s.st + F(2.6) + P0, 'whistle_short', 0.4]); for (const [mi] of GOALS) sfx.push([s.st + F(2.6) + goalAt(mi), 'crowd_roar', 0.5]); sfx.push([s.st + F(2.6) + P1 + 20, 'whistle_long', 0.4]); }
		if (s.t === 'winner') { sfx.push([s.st, 'crowd_roar', 0.5]); sfx.push([s.st + 10, 'sfx2/k_jingles_NES07', 0.3]); }
		if (s.t === 'cta') sfx.push([s.st + F(4.6), 'click', 0.5]);
	}
	return {sfx: sfx.sort((a, b) => a[0] - b[0]), music, total: TOTAL};
};
