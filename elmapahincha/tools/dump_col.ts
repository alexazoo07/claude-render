import {VCOL_TOTAL, colSfx, colMusic} from '../src/col/VideoCol';
import fs from 'fs';
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/sfx_col.json', JSON.stringify(colSfx()));
fs.writeFileSync('out/music_col.txt', colMusic());
console.log(VCOL_TOTAL, (VCOL_TOTAL / 3600).toFixed(2));
