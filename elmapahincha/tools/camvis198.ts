import {SEGS, camAt} from '../src/w198/Video198';
import {contact} from '../src/w198/sim3';
let off = 0, tot = 0; const bad: number[] = [];
for (const s of SEGS as any[]) {
	if (s.t !== 'match') continue;
	tot++;
	const f = s.st + Math.round(s.T.rev * 60);
	const c = camAt(f); const p = contact(s.m).pt;
	const sx = 960 + (p[0] - c.x) * c.z, sy = 540 + (p[1] - c.y) * c.z;
	if (sx < 80 || sx > 1840 || sy < 140 || sy > 1000) { off++; bad.push(s.m); }
}
console.log('matches', tot, 'contact off-screen at reveal', off, bad.slice(0, 40).join(','));
