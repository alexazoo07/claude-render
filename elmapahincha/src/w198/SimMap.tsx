// 198 · conquest map: Atlas look (relief land, textured sea) + Voronoi provinces painted with the owner's flag
import React, {useId, useMemo} from 'react';
import {staticFile, useCurrentFrame} from 'remotion';
import {WORLD, WCam} from '../v5/WorldLayer5';
import {FlagCover} from '../flagCover';
import {Face12, FaceMood, INK, BEIGE} from '../v12/Atlas';
import {G, TEAMS, CELL_T, TBOX, faceAnchor, boxOfCells} from './sim3';

const KEYS = Object.keys(WORLD);
const REL = {x: 0, y: 20, w: 3830, h: 1720};
const ALL_CELLS_D = G.cells.map((c) => c.d).join('');
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type FaceOv = {mood?: FaceMood; size?: number; talk?: number; look?: [number, number]; hide?: boolean};
export type MapProps = {
	cam: WCam;
	own: Int16Array;
	faces?: 'auto' | 'none';
	faceOv?: Record<string, FaceOv>;
	faceMin?: number; // min cells to show a face
	dim?: number;
	hl?: string[]; // owners to highlight (others dimmed slightly)
	children?: React.ReactNode;
	top?: React.ReactNode;
};

export const SimMap: React.FC<MapProps> = ({cam, own, faces = 'auto', faceOv = {}, faceMin = 1, dim = 0, hl, children, top}) => {
	const f = useCurrentFrame();
	const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
	const z = cam.z;
	const W = 1920, H = 1080;
	const tf = `translate(${W / 2} ${H / 2}) scale(${z}) translate(${-cam.x} ${-cam.y})`;
	const wx = (-cam.x * z * 0.35 + f * 0.35) % 448, wy = (-cam.y * z * 0.35 + Math.sin(f / 50) * 6) % 112;
	const view = useMemo(() => {
		// groups (orig team t, owner o) -> cell ids
		const groups = new Map<number, number[]>();
		const byOwner = new Map<number, number[]>();
		for (let c = 0; c < own.length; c++) {
			const o = own[c];
			const key = CELL_T[c] * 1000 + o;
			let g = groups.get(key); if (!g) { g = []; groups.set(key, g); } g.push(c);
			let b = byOwner.get(o); if (!b) { b = []; byOwner.set(o, b); } b.push(c);
		}
		// owner borders: shared edges whose cells have different owners
		let bd = '';
		for (const [a, b, d] of G.edges) if (own[a] !== own[b]) bd += d;
		// conquered land: very wide/tall countries get several flag copies (one per slice) so the whole flag
		// is always readable (a single stretched copy over Russia only showed the middle stripe)
		const parts: {key: string; t: number; o: number; ids: number[]; b: [number, number, number, number]}[] = [];
		for (const [key, ids] of groups) {
			const t = Math.floor(key / 1000), o = key % 1000;
			const b = boxOfCells(ids);
			const w = b[2] - b[0], h = b[3] - b[1];
			const ar = w / Math.max(1, h);
			const GS = 230; // conquered land: one flag copy per ~230 px tile, so a big conquest always shows the whole flag
			if (o === t || (w < GS * 1.5 && h < GS * 1.5 && ar < 2.2 && ar > 0.6)) { parts.push({key: String(key), t, o, ids, b}); continue; }
			const nx = Math.max(1, Math.round(w / GS)), ny = Math.max(1, Math.round(h / GS));
			const tiles = new Map<number, number[]>();
			for (const c of ids) {
				const [cx, cy] = G.cells[c].c;
				const ix = Math.min(nx - 1, Math.floor(((cx - b[0]) / Math.max(1, w)) * nx)), iy = Math.min(ny - 1, Math.floor(((cy - b[1]) / Math.max(1, h)) * ny));
				const k2 = iy * 100 + ix;
				let tl = tiles.get(k2); if (!tl) { tl = []; tiles.set(k2, tl); } tl.push(c);
			}
			for (const [k2, sub] of tiles) {
				const ix = k2 % 100, iy = Math.floor(k2 / 100);
				const tb: [number, number, number, number] = [b[0] + (ix * w) / nx, b[1] + (iy * h) / ny, b[0] + ((ix + 1) * w) / nx, b[1] + ((iy + 1) * h) / ny];
				const cb = boxOfCells(sub);
				// the flag covers the tile, extended to the cells that stick out of it
				parts.push({key: key + '_' + k2, t, o, ids: sub, b: [Math.min(tb[0], cb[0]), Math.min(tb[1], cb[1]), Math.max(tb[2], cb[2]), Math.max(tb[3], cb[3])]});
			}
		}
		return {parts, byOwner: [...byOwner.entries()], bd};
	}, [own]);
	const vis = (x0: number, y0: number, x1: number, y1: number) => {
		const sx0 = 960 + (x0 - cam.x) * z, sx1 = 960 + (x1 - cam.x) * z, sy0 = 540 + (y0 - cam.y) * z, sy1 = 540 + (y1 - cam.y) * z;
		return sx1 > -40 && sx0 < W + 40 && sy1 > -40 && sy0 < H + 40;
	};
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<defs>
				<pattern id={`wv${uid}`} width={448} height={112} patternUnits="userSpaceOnUse" patternTransform={`translate(${wx} ${wy})`}>
					<image href={staticFile('tex/waves.png')} width={448} height={112} />
				</pattern>
				<clipPath id={`land${uid}`}>{KEYS.map((k) => <path key={k} d={WORLD[k].d} />)}</clipPath>
				{view.parts.map((q) => <clipPath key={q.key} id={`g${uid}${q.key}`}><path d={q.ids.map((i) => G.cells[i].d).join('')} /></clipPath>)}
				<radialGradient id={`vg${uid}`} cx="50%" cy="48%" r="75%">
					<stop offset="55%" stopColor="#000" stopOpacity={0} />
					<stop offset="100%" stopColor="#031024" stopOpacity={0.42} />
				</radialGradient>
			</defs>
			<rect width={W} height={H} fill="#2A72BA" />
			<g transform={tf}><image href={staticFile('tex/ocean.jpg')} x={REL.x} y={REL.y} width={REL.w} height={REL.h} preserveAspectRatio="none" /></g>
			<rect width={W} height={H} fill={`url(#wv${uid})`} />
			<g transform={tf}>
				<g fill="none" strokeLinejoin="round" stroke="#CFEAFF">
					<g strokeWidth={10 / z} opacity={0.16}>{KEYS.map((k) => <path key={k} d={WORLD[k].d} />)}</g>
					<g strokeWidth={4 / z} opacity={0.3}>{KEYS.map((k) => <path key={k} d={WORLD[k].d} />)}</g>
				</g>
				<g transform={`translate(${2 / z} ${4 / z})`} opacity={0.28}>{KEYS.map((k) => <path key={k} d={WORLD[k].d} fill="#0A2342" />)}</g>
				{KEYS.map((k) => <path key={k} d={WORLD[k].d} fill={BEIGE} />)}
				{/* owner flags, one copy per original country (like the reference) */}
				{view.parts.map(({key, t, o, b: pb}) => {
					const b = o === t ? TBOX[t] : pb;
					if (!vis(b[0], b[1], b[2], b[3])) return null;
					const dimmed = hl && !hl.includes(TEAMS[o].k);
					return (
						<g key={key} clipPath={`url(#g${uid}${key})`} opacity={dimmed ? 0.55 : 1}>
							<FlagCover flag={TEAMS[o].flag} x={b[0] - 1} y={b[1] - 1} w={b[2] - b[0] + 2} h={b[3] - b[1] + 2} />
						</g>
					);
				})}
				<image href={staticFile('tex/relief.jpg')} x={REL.x} y={REL.y} width={REL.w} height={REL.h} preserveAspectRatio="none" clipPath={`url(#land${uid})`} style={{mixBlendMode: 'multiply'}} />
				{/* province lines (faint) */}
				<path d={ALL_CELLS_D} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={0.7 / z} strokeLinejoin="round" />
				{/* coastlines + owner borders */}
				<g fill="none" stroke={INK} strokeLinejoin="round">
					<g strokeWidth={1.2 / z} opacity={0.7}>{KEYS.map((k) => <path key={k} d={WORLD[k].d} />)}</g>
					<path d={view.bd} strokeWidth={2.4 / z} opacity={0.9} strokeLinecap="round" />
				</g>
				{children}
				{faces === 'auto' && view.byOwner.map(([o, ids]) => {
					const k = TEAMS[o].k;
					const ov = faceOv[k] || {};
					if (ov.hide || ids.length < faceMin) return null;
					const [cx, cy] = faceAnchor(own, o)!;
					if (!vis(cx - 60, cy - 60, cx + 60, cy + 60)) return null;
					const base = Math.max(6, Math.min(130, Math.sqrt(ids.length) * 7.5));
					const sz = Math.min(base * (ov.size ?? 1), (ov.size && ov.size > 1.2 ? 190 : 120) / z);
					const blink = ((f + o * 37) % 200) < 4 ? 1 : 0;
					return <g key={'f' + o} transform={`translate(${cx} ${cy}) scale(${sz / 100}) translate(-100 -100)`}><Face12 mood={ov.mood ?? 'neutral'} talk={ov.talk ?? 0} look={ov.look} blink={blink} noBlush /></g>;
				})}
				{top}
			</g>
			<rect width={W} height={H} fill={`url(#vg${uid})`} />
			{dim > 0 && <rect width={W} height={H} fill="#06101F" opacity={dim} />}
		</svg>
	);
};
