import {TOTAL, camAt} from '../src/w198/Video198';
let rev = 0, maxdz = 0, maxv = 0, last = 0;
let prev = camAt(0), pdz = 0;
const revs: number[] = [];
for (let f = 1; f < TOTAL; f++) {
	const c = camAt(f);
	const dz = Math.log(c.z) - Math.log(prev.z);
	const v = Math.hypot(c.x - prev.x, c.y - prev.y) * c.z; // screen px per frame
	maxv = Math.max(maxv, v); maxdz = Math.max(maxdz, Math.abs(dz));
	if (Math.abs(dz) > 0.002 && Math.abs(pdz) > 0.002 && Math.sign(dz) !== Math.sign(pdz)) { rev++; revs.push(f); }
	if (Math.abs(dz) > 0.002) pdz = dz;
	prev = c;
}
console.log('frames', TOTAL, 'zoom reversals', rev, 'per min', (rev / (TOTAL / 3600)).toFixed(1), 'max zoom step', maxdz.toFixed(4), 'max pan px/frame', maxv.toFixed(1));
// shortest interval between reversals
let minGap = 1e9; for (let i = 1; i < revs.length; i++) minGap = Math.min(minGap, revs[i] - revs[i - 1]);
console.log('min gap between reversals (frames)', minGap);
