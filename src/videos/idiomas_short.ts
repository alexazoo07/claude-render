// SHORT (~31 s, vertical, con narración) de "¿Y si los IDIOMAS fueran PAÍSES?".
// Reutiliza 4 frases del vídeo largo: gancho (h1), español (es_a → redoble → es_b) y pregunta final (o1).
import { Video } from '../engine/builder';
import { C } from '../engine/theme';
import { geoBox } from '../engine/world';
import { VO } from './idiomas_vo';
import { IDI_DATA } from './idiomas';

const { LANGS, sumA, sumP } = IDI_DATA;
const v = new Video('idiomas-short', '¿Y si los IDIOMAS fueran PAÍSES? (Short)').setFps(60).short();
const FR = { left: 0.04, right: 0.12, top: 0.34, bottom: 0.36 };
const say = (t: number, k: string) => { v.vo(t, `vo/idiomas/${k}`, VO[k]); return t + VO[k]; };
const WORLD = geoBox(-150, -45, 160, 72);

// ---------- gancho: el mundo se pinta por idiomas ----------
v.hero(0.1, 99, 'talk', { obj: 'talk', x: 200, y: 520, size: 270, label: 'LOS IDIOMAS', mood: 'shocked' });
v.cam(0, WORLD, { dur: 0, ...FR, pad: 0 });
v.title2(0.05, 2.6, ['¿Y si los', '*IDIOMAS*', 'fueran *PAÍSES*?'], [C.gold, C.gold, C.yes]);
const e1 = say(0.2, 'h1');
const MONT = ['es', 'en', 'ar', 'ru', 'fr', 'pt', 'zh', 'hi'];
MONT.forEach((k, i) => { const l = LANGS[k], ti = 2.6 + i * 0.6; v.fill(ti, [...l.ids, ...(l.terr ?? [])], l.color, 0.2); v.s2(ti, 'pop', 0.35); });
v.big(2.8, e1, '+7.000', 'idiomas en el mundo', C.gold);

// ---------- el español ----------
const es = LANGS.es;
const t = e1 + 0.3;
v.fill(t - 0.2, Object.values(LANGS).flatMap((l) => [...l.ids, ...(l.terr ?? [])]), C.land, 0.3);
v.cam(t - 0.3, geoBox(-118, -56, 12, 44), { dur: 1.2, ...FR, pad: 0 });
const ea = say(t, 'es_a');
const tc = ea + 0.3 + 1.4;
es.ids.forEach((id, i) => { v.flag(t + 0.4 + i * 0.15, [id], 0.2); if (i % 2 === 0) v.s2(t + 0.4 + i * 0.15, 'pop', 0.35); });
v.rope(t + 0.2, tc + 11, 'MX', '#FFFFFF');
v.heroMood(t + 0.3, 'wow');
v.suspense(tc, 0.85, true);
v.fill(tc, es.ids, es.color, 0.4); v.flash(tc, '#FFFFFF'); v.fx(tc + 0.1, 'confetti'); v.shake(tc + 0.05, 14);
v.face(tc + 0.05, 99, 'MX', 'proud', { scale: 1.2 });
v.tag(tc + 0.05, tc + 12, 'MX', es.nation);
v.ribbon(tc, tc + 4, '¡21 PAÍSES EN 1!', es.color, 'el país del español', '★');
const eb = say(tc + 0.3, 'es_b');
v.info(t + 0.4, eb + 0.3, { flag: 'MX', name: es.nation, tag: 'IDIOMA: ESPAÑOL', chip: '561 M', chipColor: C.purple, chipAt: tc, hideTitle: true, label: 'HABLANTES', labelColor: C.purple, title: '561 M de hablantes',
  texts: ['21 países se unen en uno', `Superficie: ${(sumA(es) / 1000).toFixed(1).replace('.', ',')} M km²`, `Población: ${Math.round(sumP(es))} M`] });
v.heroMood(tc + 0.1, 'shocked');
v.bubble(tc + 4.3, eb, 'hero', '¡Más grande que China!', { side: 'right' });

// ---------- cierre ----------
const to = eb + 0.3;
v.cam(to - 0.2, WORLD, { dur: 1.2, ...FR, pad: 0 });
MONT.filter((k) => k !== 'es').forEach((k, i) => { const l = LANGS[k]; v.fill(to + i * 0.1, [...l.ids, ...(l.terr ?? [])], l.color, 0.2); });
const eo = say(to, 'o1');
v.ribbon(to + 0.2, eo + 1.4, '¡VÍDEO COMPLETO!', C.purple, 'en el canal', '▶');
v.heroMood(to + 0.2, 'happy');
export const IDI_SHORT_DUR = Math.ceil((eo + 1.5) * 10) / 10;
v.soundtrack(IDI_SHORT_DUR, ['pixel_peeker_polka'], 0.26);
export const idiomasShort = v.end(IDI_SHORT_DUR, 'Ethnologue 2026 · Banco Mundial');
