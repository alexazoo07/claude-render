import {SEGS, TOTAL, camAt} from '../src/w198/Video198';
// screen motion of a corner point per frame
const mv = new Float32Array(TOTAL);
let p = camAt(0);
for (let f = 1; f < TOTAL; f++) { const c = camAt(f); const sx = (x: number, y: number, k: any) => [960 + (x - k.x) * k.z, 540 + (y - k.y) * k.z]; const wx = p.x + 900 / p.z, wy = p.y + 500 / p.z; const a = sx(wx, wy, p), b = sx(wx, wy, c); mv[f] = Math.hypot(a[0] - b[0], a[1] - b[1]); p = c; }
let run = 0; const out: string[] = [];
for (let f = 0; f < TOTAL; f++) { if (mv[f] < 0.15) run++; else { if (run > 90) { const s: any = SEGS.find((q: any) => f - run >= q.st && f - run < q.st + q.len); out.push(`${((f - run) / 60).toFixed(1)}s +${(run / 60).toFixed(1)}s ${s.t}${s.m ?? ''}`); } run = 0; } }
console.log(out.length, out.join(' | '));
