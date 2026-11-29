// 198 · conquest map: Atlas look (relief land, textured sea) + Voronoi provinces painted with the owner's flag
import React, {useId, useMemo} from 'react';
import {staticFile, useCurrentFrame} from 'remotion';
import {WORLD, WCam} from '../v5/WorldLayer5';
import {FlagCover} from '../flagCover';
import {Face12, FaceMood, INK, BEIGE} from '../v12/Atlas';
import {G, TEAMS, CELL_T, TBOX, ownersAt, movedBy, faceAnchor} from './sim';

const KEYS = Object.keys(WORLD);
const REL = {x: 0, y: 20, w: 3830, h: 1720};
const ALL_CELLS_D = G.cells.map((c) => c.d).join('');
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type FaceOv = {mood?: FaceMood; size?: number; talk?: number; look?: [number, number]; hide?: boolean};
export type MapProps = {
	cam: WCam;
	ev: number; // fractional event position
	flashFrames?: number; // how long a conquest flash lasts (in events)
	faces?: 'auto' | 'none';
	faceOv?: Record<string, FaceOv>;
	faceMin?: number; // min cells to show a face
	dim?: number;
	hl?: string[]; // owners to highlight (others dimmed slightly)
	children?: React.ReactNode;
	top?: React.ReactNode;
};

export const SimMap: React.FC<MapProps> = ({cam, ev, faces = 'auto', faceOv = {}, faceMin = 1, dim = 0, hl, children, top}) => {
	const f = useCurrentFrame();
	const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
	const z = cam.z;
	const W = 1920, H = 1080;
	const tf = `translate(${W / 2} ${H / 2}) scale(${z}) translate(${-cam.x} ${-cam.y})`;
	const wx = (-cam.x * z * 0.35 + f * 0.35) % 448, wy = (-cam.y * z * 0.35 + Math.sin(f / 50) * 6) % 112;
	const i0 = Math.floor(ev);
	const frac = ev - i0;
	const own = ownersAt(i0);
	// cells in flight (event i0 being applied) + recent flashes
	const flight = frac > 0 ? movedBy(i0) : [];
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
		return {groups: [...groups.entries()], byOwner: [...byOwner.entries()], bd};
	}, [own]);
	// next owner for cells in flight
	const nextOwn = frac > 0 ? ownersAt(i0 + 1) : own;
	const vis = (x0: number, y0: number, x1: number, y1: number) => {
		const sx0 = 960 + (x0 - cam.x) * z, sx1 = 960 + (x1 - cam.x) * z, sy0 = 540 + (y0 - cam.y) * z, sy1 = 540 + (y1 - cam.y) * z;
		return sx1 > -40 && sx0 < W + 40 && sy1 > -40 && sy0 < H + 40;
	};
	const p = clamp01(frac * 1.6);
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<defs>
				<pattern id={`wv${uid}`} width={448} height={112} patternUnits="userSpaceOnUse" patternTransform={`translate(${wx} ${wy})`}>
					<image href={staticFile('tex/waves.png')} width={448} height={112} />
				</pattern>
				<clipPath id={`land${uid}`}>{KEYS.map((k) => <path key={k} d={WORLD[k].d} />)}</clipPath>
				{view.groups.map(([key, ids]) => <clipPath key={key} id={`g${uid}${key}`}><path d={ids.map((i) => G.cells[i].d).join('')} /></clipPath>)}
				{flight.length > 0 && <clipPath id={`fl${uid}`}><path d={flight.map((i) => G.cells[i].d).join('')} /></clipPath>}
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
				{view.groups.map(([key, ids]) => {
					const t = Math.floor(key / 1000), o = key % 1000;
					const b = TBOX[t];
					if (!vis(b[0], b[1], b[2], b[3])) return null;
					const dimmed = hl && !hl.includes(TEAMS[o].k);
					return (
						<g key={key} clipPath={`url(#g${uid}${key})`} opacity={dimmed ? 0.55 : 1}>
							<FlagCover flag={TEAMS[o].flag} x={b[0] - 1} y={b[1] - 1} w={b[2] - b[0] + 2} h={b[3] - b[1] + 2} />
						</g>
					);
				})}
				{/* cells changing hands: new owner's flag wipes in with a white flash */}
				{flight.length > 0 && (
					<g clipPath={`url(#fl${uid})`}>
						{[...new Set(flight.map((c) => CELL_T[c]))].map((t) => {
							const o = nextOwn[flight.find((c) => CELL_T[c] === t)!];
							const b = TBOX[t];
							return <g key={t} opacity={p}><FlagCover flag={TEAMS[o].flag} x={b[0] - 1} y={b[1] - 1} w={b[2] - b[0] + 2} h={b[3] - b[1] + 2} /></g>;
						})}
						<rect x={-10} y={-10} width={3900} height={2000} fill="#fff" opacity={0.75 * Math.sin(Math.PI * clamp01(frac))} />
					</g>
				)}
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
