import {TOTAL, mexCues} from '../src/mex/VideoMex';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/cues_mex.json', JSON.stringify(mexCues()));
console.log('TOTAL', TOTAL);
