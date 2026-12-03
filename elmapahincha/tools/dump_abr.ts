import {TOTAL, abrCues, SEGS} from '../src/abr/VideoAbr';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cues_abr.json', JSON.stringify(abrCues()));
console.log('TOTAL', TOTAL, (TOTAL / 60).toFixed(1));
console.log(SEGS.map((s) => `${s.t}@${(s.st / 60).toFixed(1)}`).join(' '));
