import {TOTAL, salCues, SEGS} from '../src/sal/VideoSal';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cues_sal.json', JSON.stringify(salCues()));
console.log('TOTAL', TOTAL, (TOTAL / 60).toFixed(1));
const mk = (s: typeof SEGS[number]) => s.t + (s.t === 'c' ? ':' + (s.it as any).k : s.t === 'q' ? ':' + s.it.i : '');
console.log(SEGS.map((s) => `${mk(s)}@${(s.st / 60).toFixed(1)}`).join(' '));
