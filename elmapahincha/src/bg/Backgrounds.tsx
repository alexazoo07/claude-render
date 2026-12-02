// thumbnail backgrounds: our relief map with flag-filled countries (and optional faces)
import React from 'react';
import {AbsoluteFill, Composition, Img, Still, registerRoot, staticFile} from 'remotion';
import {Atlas, Fill, FaceSpec, FaceMood} from '../v12/Atlas';
import {WORLD, WCam, isTiny} from '../v5/WorldLayer5';
import ISO from '../iso3flag.json';

const FL = ISO as Record<string, string>;
const KEYS = Object.keys(WORLD).filter((k) => FL[k]);
const MOODS: FaceMood[] = ['happy', 'smug', 'cool', 'worried', 'shock', 'happy', 'angry', 'love', 'neutral', 'sad'];
const fitKeys = (keys: string[], pad = 1.08): WCam => {
	let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
	for (const k of keys) { const b = WORLD[k].pb?.length ? WORLD[k].pb.reduce((a: number[], q: number[]) => ((q[2] - q[0]) * (q[3] - q[1]) > (a[2] - a[0]) * (a[3] - a[1]) ? q : a)) : [WORLD[k].b[0][0], WORLD[k].b[0][1], WORLD[k].b[1][0], WORLD[k].b[1][1]]; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
	const z = Math.min(1920 / ((x1 - x0) * pad), 1080 / ((y1 - y0) * pad));
	return {x: (x0 + x1) / 2, y: (y0 + y1) / 2, z};
};
const V: {name: string; cam: WCam; faces: boolean; flags?: boolean; dark?: number}[] = [
	{name: 'Mundo banderas', cam: {x: 1915, y: 880, z: 0.53}, faces: false},
	{name: 'Mundo banderas con caras', cam: {x: 1915, y: 880, z: 0.53}, faces: true},
	{name: 'Europa', cam: fitKeys(['ESP', 'PRT', 'NOR', 'FIN', 'GRC', 'TUR', 'UKR', 'IRL', 'ISL'], 1.0), faces: true},
	{name: 'Sudamérica', cam: {...fitKeys(['COL', 'VEN', 'BRA', 'ARG', 'CHL', 'PER', 'URY'], 1.0), z: 0} as WCam, faces: true},
	{name: 'Norteamérica', cam: fitKeys(['USA', 'MEX', 'CAN', 'CUB', 'PAN'], 0.95), faces: true},
	{name: 'África', cam: fitKeys(['MAR', 'EGY', 'ZAF', 'SEN', 'SOM', 'MDG'], 1.0), faces: true},
	{name: 'Asia', cam: fitKeys(['TUR', 'JPN', 'IND', 'IDN', 'RUS', 'SAU', 'PHL'], 0.8), faces: true},
	{name: 'Mundo relieve sin banderas', cam: {x: 1915, y: 880, z: 0.53}, faces: false, flags: false},
	{name: 'Mundo banderas zoom centro', cam: {x: 2050, y: 620, z: 0.95}, faces: true},
];
// South America is tall: fit by height
{ const c = fitKeys(['COL', 'VEN', 'BRA', 'ARG', 'CHL', 'PER', 'URY', 'ECU'], 1.04); V[3].cam = c; }
const BG: React.FC<{i: number}> = ({i}) => {
	const v = V[i];
	const fills: Record<string, Fill> = {};
	const faces: Record<string, FaceSpec> = {};
	if (v.flags !== false) for (const k of KEYS) fills[k] = {flag: FL[k]};
	if (v.faces) KEYS.forEach((k, j) => {
		if (isTiny(k)) return;
		const b = WORLD[k].b, w = (b[1][0] - b[0][0]) * v.cam.z, h = (b[1][1] - b[0][1]) * v.cam.z;
		if (Math.min(w, h) < (v.cam.z > 0.8 ? 90 : 40)) return;
		faces[k] = {mood: MOODS[(j * 7) % MOODS.length], look: [((j * 37) % 9) / 9 - 0.45, ((j * 13) % 5) / 10 - 0.2], max: v.cam.z > 0.8 ? 120 : 70, size: 0.8};
	});
	return (
		<AbsoluteFill>
			{/* preload every flag so the still waits until they are all loaded */}
			<div style={{position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0}}>{v.flags !== false && KEYS.map((k) => <Img key={k} src={staticFile(`flags/${FL[k]}.svg`)} style={{width: 1, height: 1}} />)}</div>
			<Atlas cam={v.cam} fills={fills} faces={faces} dark={v.dark ?? 0} />
		</AbsoluteFill>
	);
};
export const BG_NAMES = V.map((v) => v.name);
const Root: React.FC = () => <>{V.map((_, i) => <Still key={i} id={`BG-${i + 1}`} component={() => <BG i={i} />} width={1920} height={1080} />)}</>;
registerRoot(Root);
export {Composition};
