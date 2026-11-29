// 198 · state replay for the football-conquest simulation
import GEO from './geo198.json';
import SIM from './sim198.json';

export type Ev = [number, number, number, number, number, number, number[]]; // day, a, b, ga, gb, winner(-1 draw), moved cells
export type Elim = [number, number, number, number, number]; // day, loser, winner, place, eventIndex
type Geo = {cells: {t: string; d: string; c: [number, number]; b: [number, number, number, number]}[]; edges: [number, number, string][]; cap: Record<string, {cell: number; xy: [number, number]}>};
export const G = GEO as unknown as Geo;
export const S = SIM as unknown as {teams: {k: string; es: string; flag: string; elo: number; cap: string}[]; ev: Ev[]; el: Elim[]; days: number; seed: number; stats: {n: number; wins: [string, number][]}; share?: Record<string, number[]>};
export const TEAMS = S.teams;
export const TI: Record<string, number> = Object.fromEntries(TEAMS.map((t, i) => [t.k, i]));
export const NC = G.cells.length;
export const CELL_T = G.cells.map((c) => TI[c.t]);

// elimination lists per event index: loser's remaining cells pass to the winner
const ELIM_AT = new Map<number, Elim>();
for (const e of S.el) ELIM_AT.set(e[4], e);

// snapshots every K events for fast random access
const K = 40;
const SNAP: Int16Array[] = [];
{
	const own = Int16Array.from(CELL_T);
	for (let i = 0; i <= S.ev.length; i++) {
		if (i % K === 0) SNAP.push(own.slice());
		if (i < S.ev.length) apply(own, i);
	}
}
function apply(own: Int16Array, i: number) {
	const e = S.ev[i];
	if (e[5] >= 0) for (const c of e[6]) own[c] = e[5];
	const el = ELIM_AT.get(i);
	if (el) for (let c = 0; c < own.length; c++) if (own[c] === el[1]) own[c] = el[2];
}
let cacheI = -1;
let cache: Int16Array = SNAP[0];
// ownership after applying events [0, i)
export const ownersAt = (i: number): Int16Array => {
	i = Math.max(0, Math.min(S.ev.length, Math.floor(i)));
	if (i === cacheI) return cache;
	let own: Int16Array;
	let from: number;
	if (cacheI >= 0 && i > cacheI && i - cacheI < K) {
		own = cache.slice();
		from = cacheI;
	} else {
		const s = Math.floor(i / K);
		own = SNAP[s].slice();
		from = s * K;
	}
	for (let j = from; j < i; j++) apply(own, j);
	cacheI = i;
	cache = own;
	return own;
};
// cells that change owner in event i (incl. collapse on elimination)
export const movedBy = (i: number): number[] => {
	const e = S.ev[i];
	if (!e) return [];
	const el = ELIM_AT.get(i);
	if (!el) return e[5] >= 0 ? e[6] : [];
	const before = ownersAt(i);
	const out = [...e[6]];
	for (let c = 0; c < before.length; c++) if (before[c] === el[1] && !out.includes(c)) out.push(c);
	return out;
};
export const elimAt = (i: number) => ELIM_AT.get(i);
// alive count after events [0,i)
const ELIM_IDX = S.el.map((e) => e[4]).sort((a, b) => a - b);
export const aliveAfter = (i: number) => {
	let n = 0;
	for (const x of ELIM_IDX) if (x < i) n++;
	return TEAMS.length - n;
};
export const dayAt = (i: number) => (S.ev[Math.max(0, Math.min(S.ev.length - 1, Math.floor(i)))] ?? [0])[0];
export const lastElimBefore = (i: number) => {
	let best: Elim | undefined;
	for (const e of S.el) if (e[4] < i) best = e;
	return best;
};
// team bbox from its original cells
export const TBOX: [number, number, number, number][] = TEAMS.map(() => [1e9, 1e9, -1e9, -1e9]);
G.cells.forEach((c, i) => {
	const b = TBOX[CELL_T[i]];
	b[0] = Math.min(b[0], c.b[0]); b[1] = Math.min(b[1], c.b[1]); b[2] = Math.max(b[2], c.b[2]); b[3] = Math.max(b[3], c.b[3]);
});
export const cellsOf = (own: Int16Array, t: number) => {
	const out: number[] = [];
	for (let c = 0; c < own.length; c++) if (own[c] === t) out.push(c);
	return out;
};
export const boxOfCells = (ids: number[]): [number, number, number, number] => {
	const b: [number, number, number, number] = [1e9, 1e9, -1e9, -1e9];
	for (const i of ids) {
		const q = G.cells[i].b;
		b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2]); b[3] = Math.max(b[3], q[3]);
	}
	return b;
};

// face anchor for an owner: densest 48px grid bin of its cells, then the nearest owned cell
const centreCache = new WeakMap<Int16Array, Map<number, [number, number]>>();
export const faceAnchor = (own: Int16Array, t: number): [number, number] | null => {
	let m = centreCache.get(own);
	if (!m) { m = new Map(); centreCache.set(own, m); }
	const hit = m.get(t);
	if (hit) return hit;
	const bins = new Map<number, number>();
	const ids: number[] = [];
	for (let c = 0; c < own.length; c++) if (own[c] === t) {
		ids.push(c);
		const [x, y] = G.cells[c].c; const k = Math.floor(x / 48) * 1000 + Math.floor(y / 48);
		bins.set(k, (bins.get(k) ?? 0) + 1);
	}
	if (!ids.length) return null;
	let bk = 0, bv = -1;
	for (const [k, v] of bins) {
		const bx = Math.floor(k / 1000), by = k % 1000;
		let s = 0;
		for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) s += bins.get((bx + dx) * 1000 + by + dy) ?? 0;
		if (s > bv) { bv = s; bk = k; }
	}
	const cx = (Math.floor(bk / 1000) + 0.5) * 48, cy = (bk % 1000 + 0.5) * 48;
	let best = ids[0], bd = 1e18;
	for (const c of ids) { const p = G.cells[c].c; const d = (p[0] - cx) ** 2 + (p[1] - cy) ** 2; if (d < bd) { bd = d; best = c; } }
	const r = G.cells[best].c;
	m.set(t, r);
	return r;
};
export const countOf = (own: Int16Array, t: number) => { let n = 0; for (let c = 0; c < own.length; c++) if (own[c] === t) n++; return n; };
