// 198 v3 · one match per war: the winner takes the loser's whole territory (197 matches)
import GEO from './geo198.json';
import SIM from './sim198v3.json';

type Geo = {cells: {t: string; d: string; c: [number, number]; b: [number, number, number, number]}[]; edges: [number, number, string][]; cap: Record<string, {cell: number; xy: [number, number]}>};
export const G = GEO as unknown as Geo;
export type Match = [number, number, number, number, number, number, number, number]; // a, b, ga, gb, pa, pb, winner, loser
export const S = SIM as unknown as {seed: number; teams: {k: string; es: string; flag: string; elo: number; cap: string}[]; m: Match[]; stats: {n: number; wins: [string, number][]}};
export const TEAMS = S.teams;
export const M = S.m;
export const NM = M.length;
export const TI: Record<string, number> = Object.fromEntries(TEAMS.map((t, i) => [t.k, i]));
export const NC = G.cells.length;
export const CELL_T = Int16Array.from(G.cells.map((c) => TI[c.t]));

// team -> owner after m matches (m = 0..NM)
export const OWNT: Int16Array[] = [];
{
	let o = Int16Array.from(TEAMS.map((_, i) => i));
	OWNT.push(o);
	for (const [, , , , , , w, l] of M) {
		o = o.slice();
		for (let t = 0; t < o.length; t++) if (o[t] === l) o[t] = w;
		OWNT.push(o);
	}
}
const cellCache = new Map<number, Int16Array>();
export const cellOwn = (m: number): Int16Array => {
	m = Math.max(0, Math.min(NM, m));
	let c = cellCache.get(m);
	if (!c) {
		const o = OWNT[m];
		c = new Int16Array(NC);
		for (let i = 0; i < NC; i++) c[i] = o[CELL_T[i]];
		cellCache.set(m, c);
		if (cellCache.size > 12) cellCache.delete(cellCache.keys().next().value as number);
	}
	return c;
};
export const cellsOfOwner = (own: Int16Array, t: number) => { const r: number[] = []; for (let i = 0; i < own.length; i++) if (own[i] === t) r.push(i); return r; };
export const boxOfCells = (ids: number[]): [number, number, number, number] => {
	const b: [number, number, number, number] = [1e9, 1e9, -1e9, -1e9];
	for (const i of ids) { const q = G.cells[i].b; b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[2]); b[3] = Math.max(b[3], q[3]); }
	return b;
};
export const TBOX: [number, number, number, number][] = TEAMS.map(() => [1e9, 1e9, -1e9, -1e9]);
G.cells.forEach((c, i) => { const b = TBOX[CELL_T[i]]; b[0] = Math.min(b[0], c.b[0]); b[1] = Math.min(b[1], c.b[1]); b[2] = Math.max(b[2], c.b[2]); b[3] = Math.max(b[3], c.b[3]); });

// where match m is fought: closest pair winner-cell / loser-cell (before the match), and the loser's cells by distance from it
export type Contact = {pt: [number, number]; from: [number, number]; order: number[]; lbox: [number, number, number, number]};
const contactCache = new Map<number, Contact>();
export const contact = (m: number): Contact => {
	const hit = contactCache.get(m);
	if (hit) return hit;
	const own = cellOwn(m);
	const [, , , , , , w, l] = M[m];
	const W = cellsOfOwner(own, w), L = cellsOfOwner(own, l);
	let bd = 1e18, bw = W[0], bl = L[0];
	for (const i of L) { const a = G.cells[i].c; for (const j of W) { const b = G.cells[j].c; const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; if (d < bd) { bd = d; bw = j; bl = i; } } }
	const pt = G.cells[bl].c;
	const order = L.slice().sort((x, y) => { const p = G.cells[x].c, q = G.cells[y].c; return (p[0] - pt[0]) ** 2 + (p[1] - pt[1]) ** 2 - ((q[0] - pt[0]) ** 2 + (q[1] - pt[1]) ** 2); });
	const r: Contact = {pt, from: G.cells[bw].c, order, lbox: boxOfCells(L)};
	contactCache.set(m, r);
	return r;
};
// face anchor: densest 48px bin of the owner's cells
const centreCache = new WeakMap<Int16Array, Map<number, [number, number]>>();
export const faceAnchor = (own: Int16Array, t: number): [number, number] | null => {
	let mm = centreCache.get(own);
	if (!mm) { mm = new Map(); centreCache.set(own, mm); }
	const hit = mm.get(t);
	if (hit) return hit;
	const bins = new Map<number, number>();
	const ids: number[] = [];
	for (let c = 0; c < own.length; c++) if (own[c] === t) { ids.push(c); const [x, y] = G.cells[c].c; const k = Math.floor(x / 48) * 1000 + Math.floor(y / 48); bins.set(k, (bins.get(k) ?? 0) + 1); }
	if (!ids.length) return null;
	let bk = 0, bv = -1;
	for (const [k] of bins) { const bx = Math.floor(k / 1000), by = k % 1000; let s = 0; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) s += bins.get((bx + dx) * 1000 + by + dy) ?? 0; if (s > bv) { bv = s; bk = k; } }
	const cx = (Math.floor(bk / 1000) + 0.5) * 48, cy = (bk % 1000 + 0.5) * 48;
	let best = ids[0], bd = 1e18;
	for (const c of ids) { const p = G.cells[c].c; const d = (p[0] - cx) ** 2 + (p[1] - cy) ** 2; if (d < bd) { bd = d; best = c; } }
	const r = G.cells[best].c;
	mm.set(t, r);
	return r;
};
export const countOf = (own: Int16Array, t: number) => { let n = 0; for (let c = 0; c < own.length; c++) if (own[c] === t) n++; return n; };
// how many teams each owner has eliminated directly
export const KILLS = (upto: number) => { const k = new Map<number, number>(); for (let i = 0; i < upto; i++) k.set(M[i][6], (k.get(M[i][6]) ?? 0) + 1); return k; };
