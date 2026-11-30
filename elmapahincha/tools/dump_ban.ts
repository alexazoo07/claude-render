import {TOTAL, banCues} from '../src/ban/VideoBan';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cues_ban.json', JSON.stringify(banCues()));
console.log('TOTAL', TOTAL, (TOTAL / 60).toFixed(1));
