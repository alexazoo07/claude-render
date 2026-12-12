import {nom3Cues} from '../src/nom/VideoNom3';
import fs from 'fs';
fs.writeFileSync('out/cues_nom3.json', JSON.stringify(nom3Cues()));
console.log('ok', nom3Cues().total);
