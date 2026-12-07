import {V43_TOTAL, v43Sfx, v43Music} from '../src/v43/Video43';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/sfx_v43.json', JSON.stringify(v43Sfx()));
fs.writeFileSync('out/music_v43.txt', v43Music());
console.log('TOTAL', V43_TOTAL, (V43_TOTAL/60).toFixed(2));
