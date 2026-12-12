import {nomCues} from '../src/nom/VideoNom';
import fs from 'fs';
fs.writeFileSync('out/cues_nom.json', JSON.stringify(nomCues()));
console.log('ok', nomCues().total);
