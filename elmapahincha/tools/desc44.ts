import {SCRIPT, NAME, OPP} from '../src/v44/data44';
import TL from '../src/v44/tl44.json';
import fs from 'fs';
const fmt = (f: number) => { const s = Math.floor(f / 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const cap = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
const ch: string[] = ['0:00 Intro', `${fmt(TL.hook)} Cómo lo medimos`];
let reg = '';
SCRIPT.forEach((e: any, i) => {
	if (e.kind === 'cta') return;
	let t = e.kind === 'focus' ? NAME[e.k] : cap(e.title);
	if (e.region !== reg) { t = `${cap(e.region).replace('oceanía', 'Oceanía')}: ${t}`; reg = e.region; }
	ch.push(`${fmt(TL.segs[i].from)} ${t}`);
});
ch.push(`${fmt(TL.fin0)} Resultado final`);
const by = (c: string) => Object.keys(OPP).filter((k) => OPP[k].cat === c).sort((a, b) => OPP[b].p - OPP[a].p).map((k) => NAME[k]);
const list = (a: string[]) => a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
const txt = `TÍTULO
¿Qué selecciones NUNCA le han ganado a ARGENTINA? 🇦🇷 (86 rivales en el mapa)

DESCRIPCIÓN
De las 86 selecciones que se han cruzado con Argentina, 48 NUNCA le han ganado. 😱🌍
Repasamos en el mapa todos los rivales de la Albiceleste, con un narrador que te cuenta los datos más curiosos… y con los propios países metiendo baza: Brasil presume, Uruguay pica, Suiza se queja y Argentina contesta a todos. 🗣️🔥

¿Sabías que Suiza lleva 8 partidos sin ganarle? ¿Que Costa Rica nunca lo ha conseguido y en noviembre de 2026 se llevó un 7-0 en Córdoba? ¿Y que Irlanda ni siquiera le ha marcado un gol en 5 partidos? 👀

👇 ¿Qué selección quieres en el próximo vídeo? ¡Déjalo en los comentarios!

CÓMO LO MEDIMOS
🟢 NUNCA LE GANÓ: nunca le ha ganado a Argentina
🟣 ALGUNA VEZ: le ha ganado, pero pierde más
🟠 IGUALADOS: mismas victorias que derrotas
🔴 BESTIA NEGRA: le gana más veces a Argentina

CAPÍTULOS
${ch.join('\n')}

RESULTADO FINAL
🟢 Nunca le ganó (48): ${list(by('SIN'))}
🟣 Alguna vez (27): ${list(by('RES'))}
🟠 Igualados (2): ${list(by('MIE'))}
🔴 Bestia negra (9): ${list(by('PAN'))}

FUENTE Y NOTAS
• Resultados de todos los partidos oficiales y amistosos de la selección argentina absoluta (1902 - noviembre de 2026), del dataset público de resultados internacionales de Mart Jürisoo (github.com/martj42/international_results).
• Los partidos decididos en penaltis cuentan como empate.
• Se incluyen 86 selecciones actuales. Se excluyen selecciones desaparecidas o no reconocidas por la FIFA (Yugoslavia, Checoslovaquia, RDA, Cataluña, País Vasco…). Alemania Occidental cuenta como Alemania y la URSS como Rusia.
• Voces generadas con ElevenLabs.

#argentina #seleccionargentina #futbol #mapa #elmapahincha

ETIQUETAS
argentina, selección argentina, la albiceleste, quién nunca le ha ganado a argentina, argentina invicta, argentina vs brasil, argentina vs uruguay, historial argentina, mundial 2026, messi, fútbol, selecciones de fútbol, mapa del mundo, el mapa hincha, countryballs, bestia negra
`;
fs.writeFileSync('out/desc44.txt', txt); console.log(txt.slice(0, 2600));
