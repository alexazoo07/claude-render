import {TOTAL, uruCues} from '../src/uru/VideoUru';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cues_uru.json', JSON.stringify(uruCues()));
console.log('TOTAL', TOTAL);
