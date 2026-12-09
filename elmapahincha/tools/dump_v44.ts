import {V44_TOTAL, v44Sfx, v44Music} from '../src/v44/Video44';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/sfx_v44.json', JSON.stringify(v44Sfx()));
fs.writeFileSync('out/music_v44.txt', v44Music());
console.log('TOTAL', V44_TOTAL, (V44_TOTAL/60).toFixed(2));
