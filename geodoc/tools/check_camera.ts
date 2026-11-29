import {buildTrack} from '../src/engine/camera';
import fs from 'fs';
const sb = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const f = buildTrack(sb.scenes); const fps = 60;
const N = Math.round(sb.meta.duration * fps); const v: number[] = [];
let prev = f(0); const out: string[] = [];
for (let i = 1; i < N; i++) {
  const c = f(i / fps);
  const dAlt = Math.abs(Math.log(c.alt / prev.alt)) * 100;
  const dPos = Math.hypot((c.lon - prev.lon)*Math.cos(c.lat*Math.PI/180), c.lat - prev.lat) / (c.alt / 111) * 100;
  const dP = Math.abs(c.pitch - prev.pitch), dB = Math.abs(c.bearing - prev.bearing);
  v.push(dAlt + dPos + dP + dB); prev = c;
}
let maxv = 0;
for (let i = 1; i < v.length - 1; i++) {
  const nb = (v[i-1] + v[i+1]) / 2; maxv = Math.max(maxv, v[i]);
  if (v[i] > 0.4 && v[i] > 3 * nb + 0.2) out.push(`SALTO ${((i+1)/fps).toFixed(2)}s mov=${v[i].toFixed(2)} vecinos=${nb.toFixed(2)}`);
  const acc = Math.abs(v[i] - v[i-1]); if (acc > 0.5) out.push(`ACEL ${((i+1)/fps).toFixed(2)}s dv=${acc.toFixed(2)}`);
}
console.log('max mov/frame', maxv.toFixed(2));
console.log(out.length, 'saltos'); console.log(out.slice(0, 60).join('\n'));
