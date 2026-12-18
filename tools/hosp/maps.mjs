// saca paths svg de los mapas q necesito (iberia, estrecho, uk->benidorm)
import fs from 'fs';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
const w = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const all = feature(w, w.objects.countries).features;
const get = (n) => all.find((f) => f.properties.name === n);
const mk = (names, focus, box, pts) => {
  const pr = geoMercator().center(focus.c).scale(focus.s).translate([960, 560]);
  const p = geoPath(pr);
  const o = {paths: {}, pts: {}};
  for (const n of names) o.paths[n] = p(get(n));
  for (const [k, ll] of Object.entries(pts || {})) o.pts[k] = pr(ll).map((v) => Math.round(v));
  return o;
};
const out = {
  iberia: mk(['Spain', 'Portugal', 'France', 'Morocco', 'Andorra'], {c: [-3.8, 40.0], s: 5200}, 0, {mad: [-3.7, 40.4], lis: [-9.14, 38.72]}),
  uk: mk(['United Kingdom', 'Ireland', 'France', 'Spain', 'Portugal', 'Belgium', 'Netherlands', 'Germany', 'Switzerland', 'Italy', 'Morocco', 'Algeria', 'Andorra', 'Luxembourg'], {c: [-1.5, 45.0], s: 1900}, 0, {lon: [-0.12, 51.5], ben: [-0.13, 38.54], mad: [-3.7, 40.4]}),
};
// estrecho: zoom a mano
{
  const pr = geoMercator().center([-5.6, 35.95]).scale(38000).translate([960, 560]);
  const p = geoPath(pr);
  const w10 = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json'));
  const a10 = feature(w10, w10.objects.countries).features;
  const g = (n) => a10.find((f) => f.properties.name === n);
  out.estrecho = {paths: {Spain: p(g('Spain')), Morocco: p(g('Morocco'))}, pts: {tar: pr([-5.61, 36.0]).map(Math.round), cir: pr([-5.48, 35.91]).map(Math.round)}};
}
fs.writeFileSync('src/hosp/maps.json', JSON.stringify(out));
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [Object.keys(v.paths).length, v.pts, JSON.stringify(v).length]])));
