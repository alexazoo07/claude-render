import {SEGS, camAt} from '../src/w198/Video198';
import {contact, cellOwn, faceAnchor, M} from '../src/w198/sim3';
let tot = 0; const bad: string[] = [];
const on = (p: [number, number], c: {x: number; y: number; z: number}) => { const sx = 960 + (p[0] - c.x) * c.z, sy = 540 + (p[1] - c.y) * c.z; return sx > 60 && sx < 1860 && sy > 100 && sy < 1040; };
for (const s of SEGS as any[]) {
	if (s.t !== 'match') continue;
	tot++;
	const own = cellOwn(s.m); const [, , , , , , w, l] = M[s.m];
	const pw = faceAnchor(own, w)!, pl = faceAnchor(own, l)!, pt = contact(s.m).pt;
	const fr = [s.st + Math.round(s.T.rev * 60), s.st + Math.round(s.T.waveEnd * 60) - 1, s.st + s.len - 70];
	const miss: string[] = [];
	for (const f of fr) { const c = camAt(f); if (!on(pw, c)) miss.push('W@' + (f - s.st)); if (!on(pl, c)) miss.push('L@' + (f - s.st)); if (!on(pt, c)) miss.push('P@' + (f - s.st)); }
	if (miss.length) bad.push(`${s.m}${s.feat ? '*' : ''}:${miss.join('/')}`);
}
console.log('matches', tot, 'with something off-screen', bad.length); console.log(bad.join('  '));
