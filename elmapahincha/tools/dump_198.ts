import {SEGS, TOTAL, v198Cues} from '../src/w198/Video198';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cues_198.json', JSON.stringify(v198Cues()));
fs.writeFileSync('out/segs_198.json', JSON.stringify(SEGS.map((s, i) => ({i, t: s.t, m: (s as any).m, feat: !!(s as any).feat, st: s.st, len: s.len}))));
console.log('TOTAL', TOTAL, (TOTAL / 60).toFixed(1), 'segs', SEGS.length);
