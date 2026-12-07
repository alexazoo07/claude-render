import {TOTAL, ligaCues, SEGS} from '../src/liga/VideoLiga';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cues_liga.json', JSON.stringify(ligaCues()));
console.log('TOTAL', TOTAL, (TOTAL / 60).toFixed(1));
console.log(SEGS.map((s) => `${s.t}@${(s.st / 60).toFixed(1)}`).join(' '));
