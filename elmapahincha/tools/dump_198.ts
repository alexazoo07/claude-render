import {BEATS, TOTAL, v198Cues} from '../src/w198/Video198';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cues_198.json', JSON.stringify(v198Cues()));
fs.writeFileSync('out/beats_198.json', JSON.stringify(BEATS.map((b, i) => ({i, st: b.st, len: b.len, ui: (b.ui ?? []).map((x) => x.t).join(','), cap: b.cap?.[0]?.[0]}))));
console.log('TOTAL', TOTAL, (TOTAL / 60).toFixed(1));
