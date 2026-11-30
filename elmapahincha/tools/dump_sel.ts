import {TOTAL, selCues} from '../src/sel/VideoSel';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cues_sel.json', JSON.stringify(selCues()));
console.log('TOTAL', TOTAL, (TOTAL / 60).toFixed(1));
