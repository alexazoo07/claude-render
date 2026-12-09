import {NAME, OPP, SCRIPT} from '../src/v44/data44';
import {WORLD} from '../src/v5/WorldLayer5';
console.log('missing names', Object.keys(OPP).filter((k) => !NAME[k]));
console.log('missing in WORLD', Object.keys(OPP).filter((k) => !WORLD[k]), 'ARG', !!WORLD.ARG);
console.log('script', SCRIPT.length);
