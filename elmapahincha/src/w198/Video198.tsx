// 198 · "Enfrenté a las 198 selecciones hasta que quedó 1" — football conquest simulation
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Fonts} from '../fonts';
import {LILITA, RUBIK} from '../fonts';
import {INK, FaceMood} from '../v12/Atlas';
import {WCam} from '../v5/WorldLayer5';
import {SimMap, FaceOv} from './SimMap';
import {G, S, TEAMS, TI, ownersAt, movedBy, aliveAfter, dayAt, cellsOf, boxOfCells, TBOX, faceAnchor, countOf} from './sim';
import {Counter, StatusBar, Ticker, Caption, Bubble, ElimCard, VSCard, Chapter, Rules, Thousand, AliveGrid, BigTitle, ShareChart, Ranking, TopEmp, Ball, Flag, T, GOLD, RED, CREAM, clamp01, easeOut, easeInOut, backOut, fmtN} from './UI198';
import VO from './vo198.json';
import STATS from './stats1000.json';
import VO_TEXT from './vo198_text.json';

export const FPS = 60;
const VOD = VO as Record<string, number>;
const ELP = (place: number) => S.el.find((e) => e[3] === place)![4];
const ELX = (place: number) => S.el.find((e) => e[3] === place)!;

type CamSpec = 'world' | {k: string[]; own?: boolean; pad?: number; zMax?: number} | {box: [number, number, number, number]} | WCam;
type Ui =
	| {t: 'elim'; place: number; at: number; dur?: number}
	| {t: 'vs'; a: string; b: string; ga: number; gb: number; at: number; dur: number; score?: number; moods?: [FaceMood, FaceMood]}
	| {t: 'ch'; n: number; title: string}
	| {t: 'rules'} | {t: 'thousand'} | {t: 'grid'} | {t: 'title'} | {t: 'share'} | {t: 'rank'; page: number}
	| {t: 'rule'; n: number; at: number} | {t: 'start'} | {t: 'top'} | {t: 'elo'} | {t: 'sub'} | {t: 'four'} | {t: 'winner'} | {t: 'cta'} | {t: 'rew'} | {t: 'duel'} | {t: 'prov'; k: string; at: number; dur: number};
type Beat = {
	d: number; // seconds
	ev: number | [number, number];
	ease?: 'lin' | 'io' | 'out' | 'in';
	cam: CamSpec;
	cap?: [string, string?, number?, number?][]; // text, highlight, at (s), dur (s)
	say?: [string, string, number][]; // voice id, team, at (s)
	ui?: Ui[];
	mode?: 'sim' | 'rew' | 'pause' | 'end';
	hud?: boolean;
	faces?: Record<string, FaceMood>;
	big?: string[]; // owners whose faces are drawn bigger
	music?: string;
	sfx?: [number, string, number][];
	dim?: number;
};

const B: Beat[] = [
	// ---------------------------------------------------------------- INTRO (fast, always moving)
	{d: 4, ev: 0, cam: {x: 1915, y: 900, z: 0.56}, music: 'Sneaky_Snitch', ui: [{t: 'title'}], faces: {ARG: 'happy'}, say: [['s_arg', 'ARG', 2.1]], sfx: [[0, 'boom', 0.45]]},
	{d: 4.6, ev: 0, cam: {x: 1950, y: 540, z: 2.4}, ui: [{t: 'rule', n: 0, at: 0.2}, {t: 'rule', n: 1, at: 1.9}], cap: [['3.467 provincias. Cada día, partidos contra tus vecinos.', '3.467', 0.3, 4.2]], sfx: [[0, 'sfx2/WhooshMedium_02', 0.4], [0.3, 'pop_1', 0.3], [1.9, 'pop_2', 0.3]]},
	{d: 5, ev: 0, cam: {x: 1880, y: 600, z: 1.7}, ui: [{t: 'elo'}], cap: [['Tu fuerza: el Elo real de tu selección.', 'Elo real', 0.3, 4.5]], sfx: [[0.2, 'sfx2/WhooshSmall_02', 0.4]]},
	{d: 7.6, ev: [0, 2.6], cam: {k: ['DMA', 'VCT', 'LCA', 'BRB']}, faces: {VCT: 'happy', DMA: 'panic'}, big: ['VCT'], ui: [{t: 'rule', n: 2, at: 0.1}, {t: 'rule', n: 3, at: 1.4}, {t: 'elim', place: 198, at: 3.1, dur: 4.2}], cap: [['Ganas: le quitas provincias. Si cae tu capital... ¡fuera!', '¡fuera!', 0.2, 2.9], ['El primero en caer: Dominica.', 'Dominica', 3.1, 4.3]], say: [['c1_vct', 'VCT', 5.8]], sfx: [[0.1, 'pop_3', 0.3], [1.4, 'pop_4', 0.3]]},
	{d: 6.5, ev: [2.6, 5.6], cam: 'world', ui: [{t: 'thousand'}], cap: [['Lo simulé 1.000 veces: España gana 2 de cada 3.', 'España', 0.4, 6]], say: [['r_esp', 'ESP', 4.2]], sfx: [[0.2, 'sfx2/WhooshSmall_01', 0.4]]},
	{d: 8.4, ev: [5.6, 12], cam: {k: ['CHE', 'LIE', 'DEU', 'LUX', 'AUT', 'BEL']}, faces: {CHE: 'smug', DEU: 'cool'}, cap: [['Esta es la partida 1. ¿Quién crees que gana? Coméntalo.', 'Coméntalo', 0.2, 3.4], ['Suiza se come a Liechtenstein... y Alemania, a Luxemburgo.', 'Alemania', 3.7, 4.6]], say: [['c1_che', 'CHE', 1.4], ['c1_deu', 'DEU', 5.0]]},
	{d: 6.72, ev: [12, 30], cam: {k: ['BDI', 'TZA', 'GAB', 'STP', 'GNB', 'GIN', 'KEN']}, cap: [['En África: Burundi, Santo Tomé, Guinea-Bisáu...', undefined, 0.2, 5.6]], say: [['d6a', 'TZA', 0.9], ['d6b', 'GAB', 3.6]]},
	{d: 6.72, ev: [30, 42], cam: {k: ['MDA', 'UKR', 'MNE', 'SRB', 'MKD', 'EST', 'LVA']}, faces: {SRB: 'smug', EST: 'happy'}, cap: [['Día 2: Serbia, Kosovo y Estonia ya muerden.', 'Día 2', 0.2, 5.6]], say: [['d7a', 'KOS', 0.9], ['d7b', 'UKR', 3.6]]},
	{d: 6.4, ev: [42, 46], cam: {k: ['BRB', 'VCT', 'LCA', 'GRD']}, faces: {BRB: 'cool', VCT: 'shock'}, ui: [{t: 'elim', place: 184, at: 1.0, dur: 4.6}], cap: [['Y San Vicente, el que eliminó al primero... cae ante Barbados.', 'Barbados', 0.6, 5.6]], say: [['d8a', 'BRB', 3.4]]},
	// ---------------------------------------------------------------- CH2 LOS PEQUEÑOS CAEN
	{d: 3.4, ev: [46, 50], cam: 'world', ui: [{t: 'ch', n: 1, title: 'LOS PEQUEÑOS CAEN'}], sfx: [[0, 'sfx3/fwhoosh', 0.5]]},
	{d: 7.28, ev: [50, 66], cam: {k: ['EST', 'LVA', 'LTU', 'FIN', 'BLR']}, faces: {EST: 'happy'}, big: ['EST'], cap: [['Estonia se come el Báltico: Letonia... y ahora Lituania.', 'Báltico', 0.3, 5.8]], say: [['x_est', 'EST', 3.4]]},
	{d: 6.72, ev: [66, 96], cam: {k: ['NZL', 'TON', 'FJI', 'WSM', 'PYF', 'AUS']}, faces: {NZL: 'smug'}, cap: [['Nueva Zelanda empieza a comerse el Pacífico: cae Tonga.', 'Pacífico', 0.2, 5.6]], say: [['d11a', 'NZL', 0.9], ['d11b', 'FJI', 3.4]]},
	{d: 6.72, ev: [96, 117], cam: {k: ['CHE', 'SMR', 'ITA', 'AUT']}, faces: {CHE: 'happy', ITA: 'worried'}, cap: [['San Marino, la república más antigua del mundo, cae ante Suiza.', 'Suiza', 0.4, 5.4]], say: [['c2_smr', 'SMR', 3.6]]},
	{d: 6.72, ev: [117, 147], cam: {k: ['NIR', 'ENG', 'IRL', 'SCT', 'WLS']}, faces: {ENG: 'smug'}, cap: [['Inglaterra recupera Irlanda del Norte.', 'Inglaterra', 0.3, 5.4]], say: [['c2_eng', 'ENG', 1.8]]},
	{d: 6.72, ev: [147, 240], cam: {k: ['CUB', 'DOM', 'HTI', 'JAM', 'PRI']}, faces: {DOM: 'cool'}, cap: [['República Dominicana: 4-0 a Cuba... y se queda con Haití.', 'República Dominicana', 0.3, 5.5]], say: [['d14a', 'DOM', 0.9], ['d14b', 'CUB', 3.4]]},
	{d: 6.72, ev: [240, 278], cam: {k: ['JPN', 'TWN', 'KOR', 'PRK', 'IND', 'BGD']}, cap: [['India le mete 6 a Bangladesh... y Japón ya tiene Taiwán.', 'India', 0.3, 5.5]], say: [['d15a', 'IND', 0.9], ['d15b', 'JPN', 3.6]]},
	{d: 11.6, ev: [278, 282], cam: {k: ['URY', 'ARG', 'BRA'], pad: 1.25}, faces: {URY: 'angry', ARG: 'cool'}, big: ['ARG'], ui: [{t: 'vs', a: 'URY', b: 'ARG', ga: 0, gb: 6, at: 0.2, dur: 5.8, score: 3.6}, {t: 'elim', place: 142, at: 6.2, dur: 4.6}], cap: [['Día 17: el primer gran clásico.', 'gran clásico', 0.2, 3.2]], say: [['c2_ury', 'URY', 1.0], ['c2_arg', 'ARG', 7.6]], sfx: [[3.6, 'crowd_roar', 0.35]]},
	{d: 6.72, ev: [282, 300], cam: {k: ['PAN', 'COL', 'CRI', 'VEN']}, faces: {COL: 'happy', PAN: 'sad'}, cap: [['Colombia se queda Panamá.', 'Panamá', 0.3, 5.4]], say: [['c2_col', 'COL', 1.6]]},
	{d: 6.72, ev: [300, 353], cam: {k: ['KOS', 'ROU', 'SRB', 'BGR', 'HUN']}, faces: {KOS: 'cool', ROU: 'shock'}, cap: [['Kosovo 7, Rumanía 0. Sí, has leído bien.', 'Kosovo 7', 0.3, 5.4]], say: [['d18a', 'KOS', 0.9], ['d18b', 'ROU', 3.4]]},
	{d: 7.28, ev: [353, 424], cam: {k: ['ESP', 'AND', 'FRA', 'WLS', 'PRT']}, faces: {ESP: 'smug', FRA: 'smug'}, cap: [['Francia se come a Gales. España, a Andorra.', 'España', 0.3, 5.8]], say: [['c2_esp', 'ESP', 3.6]]},
	{d: 7.28, ev: [424, 437], cam: {k: ['KOR', 'PRK', 'JPN', 'CHN']}, faces: {KOR: 'happy', PRK: 'shock'}, big: ['KOR'], cap: [['Corea del Sur 4, Corea del Norte 1.', 'Corea del Sur 4', 0.3, 5.8]], say: [['x_kor', 'KOR', 3.0]]},
	{d: 6.72, ev: [437, 530], cam: 'world', cap: [['Día 39: los pequeños ya casi no existen.', 'Día 39', 0.3, 5.4]], say: [['d21a', 'BRA', 0.9], ['d21b', 'SEN', 3.6]]},
	{d: 7.28, ev: [530, 545], cam: {k: ['JAM', 'DOM', 'CUB', 'HTI', 'PRI']}, faces: {JAM: 'happy', DOM: 'sad'}, big: ['JAM'], cap: [['Jamaica: 4-1 a República Dominicana.', 'Jamaica', 0.3, 5.8]], say: [['x_jam', 'JAM', 3.0]]},
	{d: 6, ev: [545, 548], cam: 'world', ui: [{t: 'grid'}], dim: 0.2, sfx: [[0, 'sfx2/WhooshMedium_01', 0.4]]},
	// ---------------------------------------------------------------- CH3 CAE UN CAMPEÓN
	{d: 3.4, ev: [548, 556], cam: {k: ['DEU', 'DNK', 'POL']}, ui: [{t: 'ch', n: 2, title: 'CAE UN CAMPEÓN'}], music: 'm_tense', sfx: [[0, 'sfx3/fwhoosh', 0.5]]},
	{d: 11.6, ev: [556, 572], cam: {k: ['DEU', 'POL', 'NLD', 'CZE', 'AUT']}, faces: {DEU: 'shock', DNK: 'cool'}, big: ['DNK', 'DEU'], ui: [{t: 'vs', a: 'DEU', b: 'DNK', ga: 0, gb: 1, at: 0.2, dur: 5.6, score: 3.4}, {t: 'elim', place: 113, at: 6.0, dur: 4.8}], cap: [['Día 41: cae Alemania. Cuatro Mundiales.', 'cae Alemania', 6.0, 4.8]], say: [['c3_dnk', 'DNK', 6.4], ['c3_deu', 'DEU', 9.0]], sfx: [[3.4, 'crowd_ohh', 0.4]]},
	// ---------------------------------------------------------------- CH4 NACEN LOS IMPERIOS
	{d: 3.4, ev: [572, 600], cam: 'world', ui: [{t: 'ch', n: 3, title: 'NACEN LOS IMPERIOS'}], music: 'Run_Amok', sfx: [[0, 'sfx3/fwhoosh', 0.5]]},
	{d: 6.5, ev: [600, 700], cam: {k: ['GAB', 'AGO', 'ZWE', 'BWA', 'COD'], own: true}, faces: {AGO: 'smug', BWA: 'happy'}, cap: [['Angola se come a Gabón. Botsuana, a Zimbabue.', 'Angola', 0.3, 5.8]], say: [['d27a', 'AGO', 0.9], ['d27b', 'BWA', 3.6]]},
	{d: 6.5, ev: [700, 760], cam: {k: ['SEN', 'GIN', 'CPV', 'SLE', 'GMB', 'MLI']}, faces: {SEN: 'smug'}, cap: [['Senegal se come África occidental.', 'Senegal', 0.3, 5.4]], say: [['x_sen', 'SEN', 3.0]], big: ['SEN']},
	{d: 6.5, ev: [760, 1037], cam: {k: ['BLR', 'EST', 'FIN', 'LTU'], own: true}, faces: {BLR: 'smug', EST: 'shock'}, big: ['BLR'], cap: [['Bielorrusia se come a Estonia... la que se había comido el Báltico.', 'Bielorrusia', 0.3, 5.8]], say: [['d29a', 'BLR', 0.9], ['d29b', 'EST', 3.8]]},
	{d: 6.5, ev: [1037, 1054], cam: {k: ['NOR', 'NLD', 'SWE', 'DNK'], own: true}, faces: {NOR: 'happy', NLD: 'shock'}, cap: [['Noruega 6, Países Bajos 2.', 'Noruega 6', 0.4, 6]], say: [['c4_nor', 'NOR', 4.2]]},
	{d: 7.84, ev: [1054, 1178], cam: {k: ['MEX', 'HND', 'GTM', 'SLV', 'NIC'], own: true}, faces: {MEX: 'happy'}, cap: [['México despierta: cae Honduras.', 'México', 0.3, 6.4]], say: [['c4_mex', 'MEX', 2.6]]},
	{d: 7.84, ev: [1178, 1233], cam: {k: ['ARG', 'CHL', 'BOL', 'PRY'], own: true}, faces: {ARG: 'cool', CHL: 'angry'}, cap: [['Argentina: primero Uruguay... y ahora Chile.', 'Chile', 0.3, 6.4]], say: [['c4_chl', 'CHL', 2.2], ['c4_arg', 'ARG', 4.8]]},
	{d: 6.72, ev: [1233, 1271], cam: {k: ['FRA', 'ENG', 'SCT', 'NZL'], own: true}, faces: {FRA: 'smug', ENG: 'smug'}, cap: [['Francia 9, Nueva Zelanda 1. Y Escocia cae ante Inglaterra.', 'Francia 9', 0.3, 5.5]], say: [['d33a', 'FRA', 0.9], ['d33b', 'SCT', 3.6]]},
	{d: 6.72, ev: [1271, 1424], cam: {k: ['CHE', 'BEL', 'FRA', 'DEU'], own: true}, faces: {BEL: 'cool', CHE: 'sad'}, cap: [['Bélgica elimina a Suiza.', 'Bélgica', 0.3, 5.4]], say: [['d34a', 'BEL', 0.9], ['d34b', 'CHE', 3.8]]},
	{d: 7.84, ev: [1424, 1424.6], cam: 'world', cap: [['Día 108: así está el mapa.', 'Día 108', 0.3, 6.4]]},
	{d: 7.28, ev: [1424, 1448], cam: {k: ['HUN', 'POL', 'SVK', 'CZE', 'AUT'], own: true}, faces: {HUN: 'happy', POL: 'sad'}, big: ['HUN'], cap: [['Hungría se come a Eslovaquia... y a Polonia.', 'Hungría', 0.3, 5.8]], say: [['x_hun', 'HUN', 3.0]]},
	{d: 11.6, ev: [1448, 1607], cam: {k: ['ESP', 'PRT', 'MAR'], own: true}, faces: {PRT: 'angry', ESP: 'smug'}, big: ['ESP', 'PRT'], ui: [{t: 'vs', a: 'PRT', b: 'ESP', ga: 0, gb: 1, at: 0.2, dur: 5.8, score: 3.6}, {t: 'elim', place: 70, at: 6.2, dur: 4.6}], cap: [['Día 123: el derbi ibérico.', 'derbi ibérico', 0.2, 3.2]], say: [['c4_prt', 'PRT', 6.6], ['c4_esp', 'ESP', 8.8]], sfx: [[3.6, 'crowd_roar', 0.35]]},
	{d: 6.72, ev: [1607, 1892], cam: {k: ['ESP', 'DZA', 'MAR'], own: true}, faces: {ESP: 'happy'}, cap: [['España cruza a África: cae Argelia.', 'Argelia', 0.3, 5.4]], say: [['d38a', 'DZA', 0.9], ['d38b', 'ESP', 3.8]]},
	{d: 6.72, ev: [1892, 2086], cam: {k: ['ITA', 'HRV', 'SRB', 'LBY'], own: true}, faces: {ITA: 'smug'}, cap: [['Croacia se había comido a Serbia... e Italia se come a Croacia.', 'Italia', 0.3, 5.5]], say: [['d39a', 'ITA', 0.9], ['d39b', 'HRV', 3.4]]},
	{d: 7.84, ev: [2086, 2152], cam: {k: ['COL', 'VEN', 'ECU', 'PER'], own: true}, faces: {COL: 'happy', VEN: 'sad'}, cap: [['Colombia se come a Venezuela.', 'Venezuela', 0.3, 6.4]], say: [['c4_col', 'COL', 3.4]]},
	{d: 6.72, ev: [2152, 2180], cam: {k: ['ARG', 'PRY', 'BOL', 'PER'], own: true}, faces: {ARG: 'smug'}, cap: [['Y Argentina, a Paraguay. Quedan 55.', 'Quedan 55', 0.3, 5.4]], say: [['d41a', 'PRY', 0.9], ['d41b', 'ARG', 3.4]]},
	{d: 6, ev: [2180, 2184], cam: 'world', ui: [{t: 'top'}], dim: 0.15, sfx: [[0, 'sfx2/WhooshMedium_01', 0.4]]},
	// ---------------------------------------------------------------- CH5 CAEN LOS GIGANTES
	{d: 3.4, ev: [2184, 2200], cam: 'world', ui: [{t: 'ch', n: 4, title: 'CAEN LOS GIGANTES'}], music: 'm_tense', sfx: [[0, 'sfx3/fwhoosh', 0.5]]},
	{d: 10.08, ev: [2200, 2326], cam: {k: ['IND', 'OMN', 'PAK', 'LKA'], own: true}, faces: {IND: 'shock', OMN: 'cool'}, big: ['OMN'], cap: [['India: 1.400 millones de habitantes... eliminada por Omán.', 'Omán', 0.3, 6.4]], say: [['c5_ind', 'IND', 4.2], ['x_omn', 'OMN', 6.6]]},
	{d: 7.84, ev: [2326, 2476], cam: {k: ['CHN', 'KOR', 'JPN'], own: true}, faces: {KOR: 'cool', CHN: 'sad'}, cap: [['Corea del Sur conquista China.', 'China', 0.3, 6.4]], say: [['c5_kor', 'KOR', 3.6]]},
	{d: 6.5, ev: [2476, 2565], cam: {k: ['AGO', 'NAM', 'ZAF', 'BWA'], own: true}, faces: {AGO: 'cool'}, cap: [['Angola llega hasta Namibia.', 'Namibia', 0.3, 5.8]], say: [['d46a', 'AGO', 0.9], ['d46b', 'NAM', 3.4]]},
	{d: 6.72, ev: [2565, 2700], cam: {k: ['IRN', 'IRQ', 'SAU', 'QAT', 'KWT'], own: true}, faces: {IRN: 'smug'}, cap: [['Irán ya domina el golfo Pérsico.', 'Irán', 0.3, 5.4]], say: [['x_irn', 'IRN', 2.8]], big: ['IRN']},
	{d: 6.5, ev: [2700, 2800], cam: {k: ['HUN', 'UKR', 'POL', 'ROU'], own: true}, faces: {HUN: 'smug', UKR: 'sad'}, big: ['HUN'], cap: [['Hungría se come a Ucrania.', 'Ucrania', 0.3, 5.8]], say: [['d48a', 'HUN', 0.9], ['d48b', 'UKR', 3.6]]},
	{d: 7.2, ev: [2800, 2876], cam: {k: ['MEX', 'CAN', 'USA'], own: true}, faces: {MEX: 'happy'}, big: ['MEX'], cap: [['México cruza Estados Unidos... y llega a Canadá.', 'Canadá', 0.3, 6.4]], say: [['c5_mex', 'MEX', 4.4]]},
	{d: 7.84, ev: [2876, 2876.6], cam: 'world', cap: [['Día 267: así está el mapa. Quedan 43.', 'Quedan 43', 0.3, 6.4]]},
	{d: 11.6, ev: [2876, 3131], cam: {k: ['USA', 'MEX'], own: true}, faces: {USA: 'panic', MEX: 'cool'}, big: ['USA', 'MEX'], ui: [{t: 'vs', a: 'USA', b: 'MEX', ga: 1, gb: 3, at: 0.2, dur: 5.6, score: 3.4}, {t: 'elim', place: 40, at: 6.0, dur: 4.8}], cap: [['Día 305: México contra Estados Unidos.', 'México', 0.2, 3.2]], say: [['c5_usa', 'USA', 6.2], ['c5_mex2', 'MEX', 8.6]], sfx: [[3.4, 'crowd_roar', 0.35]]},
	{d: 6, ev: [3131, 3134], cam: 'world', ui: [{t: 'grid'}], dim: 0.2, sfx: [[0, 'sfx2/WhooshMedium_01', 0.4]]},
	{d: 5, ev: [3134, 3150], cam: 'world', ui: [{t: 'sub'}], cap: [['Si tu país sigue vivo... suscríbete.', 'suscríbete', 0.3, 4.6]], sfx: [[3.2, 'click', 0.5]]},
	{d: 12, ev: [3131, 3576], cam: {k: ['BRA', 'ARG'], own: true}, faces: {BRA: 'angry', ARG: 'cool'}, big: ['BRA', 'ARG'], ui: [{t: 'vs', a: 'BRA', b: 'ARG', ga: 0, gb: 1, at: 0.4, dur: 6.4, score: 4.4}, {t: 'elim', place: 35, at: 7.0, dur: 4.8}], cap: [['Día 379: el superclásico.', 'superclásico', 0.4, 3.6]], say: [['c5_bra', 'BRA', 1.8], ['c5_arg', 'ARG', 8.6]], sfx: [[4.4, 'crowd_roar', 0.4]]},
	{d: 6.5, ev: [3576, 3670], cam: {k: ['IRN', 'OMN', 'SAU', 'IND'], own: true}, faces: {IRN: 'smug', OMN: 'shock'}, big: ['IRN'], cap: [['Irán se come a Omán... el que había eliminado a la India.', 'Irán', 0.3, 5.8]], say: [['d55a', 'IRN', 0.9], ['d55b', 'OMN', 4.4]]},
	{d: 6.72, ev: [3670, 3878], cam: {k: ['ARG'], own: true}, faces: {ARG: 'smug'}, big: ['ARG'], cap: [['Argentina ya es toda Sudamérica.', 'toda Sudamérica', 0.3, 5.4]], say: [['x_arg3', 'ARG', 2.8]]},
	{d: 6.72, ev: [3878, 3972], cam: {k: ['CIV', 'NGA', 'SEN', 'CMR'], own: true}, faces: {CIV: 'happy'}, cap: [['Costa de Marfil elimina a Camerún y a Nigeria.', 'Costa de Marfil', 0.3, 5.4]], say: [['x_civ', 'CIV', 2.8]], big: ['CIV']},
	{d: 7, ev: [3972, 3972.6], cam: 'world', cap: [['Día 456: así está el mapa. Quedan 29.', 'Quedan 29', 0.3, 6.4]]},
	{d: 7.28, ev: [3972, 4039], cam: {k: ['ITA', 'ENG', 'HUN'], own: true}, faces: {ENG: 'happy', ITA: 'shock'}, cap: [['Inglaterra 4, Italia 0.', 'Inglaterra 4', 0.3, 5.8]], say: [['c5_eng', 'ENG', 2.4]]},
	{d: 6.72, ev: [4039, 4150], cam: {k: ['GRC', 'TUR'], own: true}, faces: {GRC: 'cool'}, cap: [['Grecia 7, Turquía 0.', 'Grecia 7', 0.3, 5.4]], say: [['x_grc', 'GRC', 2.8]], big: ['GRC']},
	{d: 11.6, ev: [4150, 4196], cam: {k: ['MEX', 'COL'], own: true}, faces: {MEX: 'shock', COL: 'smug'}, big: ['MEX', 'COL'], ui: [{t: 'vs', a: 'MEX', b: 'COL', ga: 1, gb: 2, at: 0.2, dur: 5.6, score: 3.4}, {t: 'elim', place: 25, at: 6.0, dur: 4.8}], cap: [['Día 480: Colombia contra el imperio de México.', 'Colombia', 0.2, 3.4]], say: [['c5_col', 'COL', 6.4], ['c5_mex3', 'MEX', 8.8]], sfx: [[3.4, 'crowd_roar', 0.35]]},
	{d: 6.72, ev: [4196, 4214], cam: {k: ['RUS', 'SWE'], own: true}, faces: {SWE: 'cool', RUS: 'sad'}, cap: [['Y Suecia elimina a Rusia.', 'Rusia', 0.3, 5.4]], say: [['x_swe', 'SWE', 2.8]], big: ['SWE']},
	{d: 6, ev: [4214, 4218], cam: 'world', ui: [{t: 'top'}], dim: 0.15, sfx: [[0, 'sfx2/WhooshMedium_01', 0.4]]},
	// ---------------------------------------------------------------- CH6 LA GUERRA DE LOS IMPERIOS
	{d: 3.4, ev: [4218, 4240], cam: 'world', ui: [{t: 'ch', n: 5, title: 'LA GUERRA DE LOS IMPERIOS'}], music: 'Run_Amok', sfx: [[0, 'sfx3/fwhoosh', 0.5]]},
	{d: 6, ev: [4240, 4244], cam: 'world', ui: [{t: 'grid'}], dim: 0.2, sfx: [[0, 'sfx2/WhooshMedium_01', 0.4]]},
	{d: 9, ev: [4244, 4596], cam: {k: ['FRA', 'ENG'], own: true}, faces: {FRA: 'sad', ENG: 'happy'}, big: ['ENG', 'FRA'], ui: [{t: 'vs', a: 'FRA', b: 'ENG', ga: 1, gb: 6, at: 0.2, dur: 4.6, score: 2.8}], cap: [['Francia 1, Inglaterra 6.', 'Inglaterra 6', 4.8, 4]], say: [['c6_fra', 'FRA', 5.0], ['c6_eng', 'ENG', 7.6]], sfx: [[2.8, 'crowd_ohh', 0.4]]},
	{d: 6.5, ev: [4596, 4850], cam: {k: ['GRC', 'UZB', 'TUR', 'KAZ'], own: true}, faces: {GRC: 'happy'}, big: ['GRC'], cap: [['Grecia llega hasta Uzbekistán.', 'Uzbekistán', 0.3, 5.8]], say: [['d67a', 'GRC', 0.9], ['d67b', 'SEN', 3.6]]},
	{d: 7.2, ev: [4850, 4885], cam: {k: ['COL', 'AUS'], own: true}, faces: {COL: 'cool'}, big: ['COL'], cap: [['Colombia cruza el Pacífico: cae Australia.', 'Australia', 0.3, 6.4]], say: [['c6_col', 'COL', 3.6]]},
	{d: 6.72, ev: [4885, 4972], cam: {k: ['ENG'], own: true}, faces: {ENG: 'smug'}, big: ['ENG'], cap: [['Inglaterra se queda Escandinavia.', 'Escandinavia', 0.3, 5.4]], say: [['d69a', 'ENG', 0.9], ['d69b', 'NOR', 3.8]]},
	{d: 7.84, ev: [4972, 4972.6], cam: 'world', cap: [['Día 587: ya solo quedan 15.', 'quedan 15', 0.3, 6.4]]},
	{d: 7.28, ev: [4972, 5090], cam: {k: ['COD', 'AGO', 'ZMB', 'TZA'], own: true}, faces: {COD: 'happy'}, big: ['COD'], cap: [['RD del Congo se come a Angola.', 'RD del Congo', 0.3, 5.8]], say: [['x_cod', 'COD', 2.8]]},
	{d: 7.28, ev: [5090, 5133], cam: {k: ['BEL', 'IRN'], own: true}, faces: {BEL: 'smug', IRN: 'shock'}, big: ['BEL'], cap: [['Bélgica cruza a Asia y elimina a Irán.', 'Irán', 0.3, 5.8]], say: [['x_bel', 'BEL', 2.8]]},
	{d: 8.96, ev: [5133, 5242], cam: {k: ['ESP'], own: true}, faces: {ESP: 'happy'}, big: ['ESP'], cap: [['España conquista África: el Congo... y Marruecos.', 'África', 0.3, 7]], say: [['c6_esp', 'ESP', 5.4]]},
	{d: 7.84, ev: [5242, 5480], cam: {k: ['SEN'], own: true}, faces: {SEN: 'cool'}, big: ['SEN'], cap: [['Quedan 9... y Senegal sigue vivo.', 'Senegal', 0.3, 6.4]], say: [['x_sen2', 'SEN', 2.8]]},
	{d: 6.5, ev: [5480, 5600], cam: {k: ['ENG', 'GRC'], own: true}, faces: {ENG: 'smug', GRC: 'shock'}, big: ['ENG'], cap: [['Grecia 0, Inglaterra 6.', 'Inglaterra 6', 0.3, 5.8]], say: [['d75a', 'ENG', 0.9], ['d75b', 'GRC', 3.4]]},
	{d: 7, ev: [5600, 5743], cam: 'world', cap: [['Caen Japón, Bélgica y Senegal. Quedan 4.', 'Quedan 4', 0.3, 6.4]], say: [['d76a', 'COL', 0.9], ['d76b', 'SEN', 3.8]]},
	{d: 7, ev: [5743, 5747], cam: 'world', ui: [{t: 'four'}], dim: 0.15, cap: [['España, Inglaterra, Colombia y Argentina.', undefined, 1.6, 6]], sfx: [[0, 'drumroll', 0.3]]},
	// ---------------------------------------------------------------- CH7 SEMIFINALES
	{d: 3.4, ev: [5747, 5760], cam: {k: ['ESP', 'COL'], own: true}, ui: [{t: 'ch', n: 6, title: 'SEMIFINALES'}], music: 'm_tense', sfx: [[0, 'sfx3/fwhoosh', 0.5]]},
	{d: 11.6, ev: [5760, 5871], cam: {k: ['ESP', 'COL'], own: true}, faces: {COL: 'panic', ESP: 'cool'}, big: ['ESP', 'COL'], ui: [{t: 'vs', a: 'ESP', b: 'COL', ga: 3, gb: 0, at: 0.2, dur: 5.6, score: 3.4}, {t: 'elim', place: 4, at: 6.0, dur: 4.8}], cap: [['España contra Colombia.', undefined, 0.2, 3.2]], say: [['c7_col', 'COL', 6.4], ['c7_esp', 'ESP', 8.6]], sfx: [[3.4, 'crowd_roar', 0.35]]},
	{d: 11.6, ev: [5871, 5908], cam: {k: ['ESP', 'ENG'], own: true}, faces: {ENG: 'shock', ESP: 'cool'}, big: ['ESP', 'ENG'], ui: [{t: 'vs', a: 'ESP', b: 'ENG', ga: 3, gb: 1, at: 0.2, dur: 5.6, score: 3.4}, {t: 'elim', place: 3, at: 6.0, dur: 4.8}], cap: [['Día 829: España contra Inglaterra.', undefined, 0.2, 3.2]], say: [['c7_eng', 'ENG', 6.6]], sfx: [[3.4, 'crowd_roar', 0.35]]},
	{d: 7.28, ev: [5908, 5926], cam: 'world', faces: {ESP: 'smug', ARG: 'worried'}, big: ['ESP', 'ARG'], cap: [['España: 85 % del planeta. Argentina: 15 %.', '85 %', 0.3, 6]], say: [['h_esp', 'ESP', 1.6]]},
	// ---------------------------------------------------------------- CH8 LA FINAL
	{d: 3.4, ev: [5926, 5926.5], cam: 'world', ui: [{t: 'ch', n: 7, title: 'LA FINAL'}], sfx: [[0, 'sfx3/fwhoosh', 0.5], [0.6, 'drumroll', 0.3]]},
	{d: 10, ev: [5926, 5935], cam: {k: ['ARG'], own: true}, faces: {ARG: 'angry', ESP: 'smug'}, big: ['ARG'], ui: [{t: 'duel'}], cap: [['Argentina solo ganó 1 de cada 10 simulaciones.', '1 de cada 10', 4.6, 4.2]], say: [['c8_esp', 'ESP', 0.5], ['c8_arg', 'ARG', 3.4]]},
	{d: 20, ev: [5935, 6060], ease: 'lin', cam: 'world', faces: {ARG: 'angry', ESP: 'worried'}, big: ['ARG', 'ESP'], ui: [{t: 'duel'}], music: 'm_triumph', cap: [['Pero Argentina empieza a remontar...', 'remontar', 0.4, 5], ['Y cruza el Atlántico.', 'el Atlántico', 7.5, 5], ['Día 939: España ya solo tiene el 62 %.', '62 %', 13, 4.8]], say: [['d84a', 'ARG', 2.6], ['d84b', 'ESP', 15.5], ['c8_esp2', 'ESP', 10.5]]},
	{d: 12, ev: [6060, 6135], cam: {k: ['ESP', 'ARG'], own: true}, faces: {ARG: 'happy', ESP: 'panic'}, big: ['ARG', 'ESP'], ui: [{t: 'duel'}], cap: [['Día 968: empate técnico. Día 990: Argentina ya tiene el 65 %.', '65 %', 0.4, 9]], say: [['d85a', 'ESP', 1.8], ['d85b', 'ARG', 5.4], ['d85c', 'ESP', 9.0]]},
	{d: 10, ev: [6135, 6144], cam: {k: ['ESP'], own: true, zMax: 6}, faces: {ARG: 'happy', ESP: 'panic'}, big: ['ESP', 'ARG'], ui: [{t: 'vs', a: 'ESP', b: 'ARG', ga: 0, gb: 3, at: 0.3, dur: 5.6, score: 3.4}, {t: 'elim', place: 2, at: 6.0, dur: 4}], cap: [['Día 997. Madrid.', 'Madrid', 0.3, 3]], sfx: [[3.4, 'crowd_roar', 0.5]], say: [['d86a', 'ARG', 6.6], ['d86b', 'ESP', 8.4]]},
	{d: 11, ev: 6144, cam: 'world', mode: 'end', faces: {ARG: 'love'}, big: ['ARG'], ui: [{t: 'winner'}], say: [['c8_arg2', 'ARG', 1.0], ['c8_esp3', 'ESP', 5.4]], sfx: [[0, 'crowd_roar', 0.5], [0.2, 'sfx2/k_jingles_NES07', 0.3]]},
	// ---------------------------------------------------------------- END
	{d: 14, ev: 6144, cam: 'world', mode: 'end', ui: [{t: 'share'}], dim: 0.2, music: 'Investigations', cap: [['El líder cambió... y España llegó al 86 %.', '86 %', 6.5, 5.3]], sfx: [[0, 'sfx2/WhooshMedium_01', 0.4]]},
	{d: 8, ev: 6144, cam: 'world', mode: 'end', ui: [{t: 'thousand'}], dim: 0.2, cap: [['En 1.000 partidas, Argentina solo ganó el 10 %.', '10 %', 3, 5]]},
	{d: 7.5, ev: 6144, cam: 'world', mode: 'end', ui: [{t: 'rank', page: 0}], dim: 0.25},
	{d: 7.5, ev: 6144, cam: 'world', mode: 'end', ui: [{t: 'rank', page: 1}], dim: 0.25},
	{d: 7.5, ev: 6144, cam: 'world', mode: 'end', ui: [{t: 'rank', page: 2}], dim: 0.25},
	{d: 7.5, ev: 6144, cam: 'world', mode: 'end', ui: [{t: 'rank', page: 3}], dim: 0.25},
	{d: 9, ev: 6144, cam: 'world', mode: 'end', faces: {ARG: 'happy'}, big: ['ARG'], ui: [{t: 'cta'}], say: [['end_arg', 'ARG', 0.8]], cap: [['Escribe tu país y su puesto en los comentarios.', 'comentarios', 3.4, 5.4]]},
];

// ---------------------------------------------------------------- timeline
const F = (s: number) => Math.round(s * FPS);
export const BEATS = (() => {
	let t = 0;
	return B.map((b0) => {
		// keep voices from overlapping and from running past the end of their beat
		let prev = -1;
		const say = (b0.say ?? []).slice().sort((x, y) => x[2] - y[2]).map(([id, k, at]) => { const a = Math.max(at, prev + 0.3); prev = a + (VOD[id] ?? 2); return [id, k, a] as [string, string, number]; });
		const b = {...b0, say, d: Math.max(b0.d, prev + 0.55)};
		const st = t; t += F(b.d); return {...b, st, len: F(b.d)};
	});
})();
export const TOTAL = BEATS.reduce((s, b) => s + b.len, 0);
const ease = (k: Beat['ease'], x: number) => (k === 'io' ? easeInOut(x) : k === 'out' ? easeOut(x) : k === 'in' ? x * x : x);
const evAt = (b: (typeof BEATS)[number], u: number) => {
	if (typeof b.ev === 'number') return b.ev;
	const [a, c] = b.ev;
	return a + (c - a) * ease(b.ease, clamp01(u / b.len));
};

const rateOf = (b: (typeof BEATS)[number]) => (typeof b.ev === 'number' ? 0 : Math.abs(b.ev[1] - b.ev[0]) / b.len);
const LEAD = 26, POST = 30;
// matches to animate around event position ev (ball flight before the flip, impact + score after)
type Shot = {j: number; x0: number; y0: number; x1: number; y1: number; p: number; age: number; w: number};
const shotsAt = (ev: number, rate: number, cam: WCam, own: Int16Array): Shot[] => {
	if (rate <= 0) return [];
	const lo = Math.max(0, Math.floor(ev - POST * rate)), hi = Math.min(S.ev.length - 1, Math.ceil(ev + LEAD * rate));
	const cand: number[] = [];
	for (let j = lo; j <= hi; j++) { const e = S.ev[j]; if (e[5] >= 0 && e[6].length) cand.push(j); }
	const stride = Math.max(1, Math.ceil(cand.length / 9));
	const out: Shot[] = [];
	for (let q = 0; q < cand.length; q += stride) {
		const j = cand[q], e = S.ev[j], w = e[5];
		const t = G.cells[e[6][0]].c;
		const sx = 960 + (t[0] - cam.x) * cam.z, sy = 540 + (t[1] - cam.y) * cam.z;
		if (sx < 40 || sx > 1880 || sy < 60 || sy > 1020) continue;
		// launch point: nearest province of the winner
		let best = -1, bd = 1e18;
		for (let c = 0; c < own.length; c++) if (own[c] === w && c !== e[6][0]) { const p = G.cells[c].c; const d = (p[0] - t[0]) ** 2 + (p[1] - t[1]) ** 2; if (d < bd) { bd = d; best = c; } }
		if (best < 0) continue;
		const s0 = G.cells[best].c;
		const d0 = Math.sqrt(bd);
		const k = Math.min(1, 26 / Math.max(1, d0)); // keep very short hops visible: start a bit further back
		const x0 = d0 < 26 ? t[0] + (s0[0] - t[0]) / k : s0[0], y0 = d0 < 26 ? t[1] + (s0[1] - t[1]) / k : s0[1];
		const fr = (j + 1 - ev) / rate; // frames until the flip (>0 = flying)
		out.push({j, x0, y0, x1: t[0], y1: t[1], p: fr > 0 ? 1 - fr / LEAD : 1, age: fr > 0 ? -1 : -fr, w});
	}
	return out;
};
const Shots: React.FC<{shots: Shot[]; z: number}> = ({shots, z}) => (
	<g>
		{shots.map((s) => {
			const e = S.ev[s.j];
			const dx = s.x1 - s.x0, dy = s.y1 - s.y0, L = Math.hypot(dx, dy);
			const cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2 - Math.max(18, L * 0.45);
			const bz = (t: number) => [(1 - t) ** 2 * s.x0 + 2 * (1 - t) * t * cx + t * t * s.x1, (1 - t) ** 2 * s.y0 + 2 * (1 - t) * t * cy + t * t * s.y1];
			if (s.age < 0) {
				const p = Math.max(0, Math.min(1, s.p));
				const pts: string[] = [];
				for (let i = 0; i <= 14; i++) { const t = Math.max(0, p - 0.45) + (Math.min(p, 1) - Math.max(0, p - 0.45)) * (i / 14); const [x, y] = bz(t); pts.push(`${x.toFixed(1)},${y.toFixed(1)}`); }
				const [bx, by] = bz(p);
				const r = 17 / z;
				return (
					<g key={s.j}>
						<polyline points={pts.join(' ')} fill="none" stroke={INK} strokeWidth={6 / z} strokeLinecap="round" opacity={0.5} />
						<polyline points={pts.join(' ')} fill="none" stroke="#fff" strokeWidth={3.2 / z} strokeLinecap="round" strokeDasharray={`${8 / z} ${6 / z}`} />
						<ellipse cx={s.x1} cy={s.y1} rx={r * 1.2 * p} ry={r * 0.5 * p} fill="#000" opacity={0.25} />
						<image href={staticFile('emoji/26bd.svg')} x={bx - r} y={by - r} width={2 * r} height={2 * r} transform={`rotate(${p * 540} ${bx} ${by})`} />
					</g>
				);
			}
			const a = s.age / POST;
			const ring = 10 + a * 46;
			const badge = backOut(s.age / 8);
			const sc = 1.25 / z;
			const txt = `${TEAMS[e[1]].k} ${e[3]}-${e[4]} ${TEAMS[e[2]].k}`;
			return (
				<g key={s.j} opacity={1 - clamp01((a - 0.7) / 0.3)}>
					<circle cx={s.x1} cy={s.y1} r={ring * sc} fill="none" stroke="#fff" strokeWidth={5 * sc * (1 - a)} />
					{[0, 1, 2, 3, 4, 5].map((i) => { const an = (i / 6) * Math.PI * 2 + s.j; const rr = (8 + a * 40) * sc; return <circle key={i} cx={s.x1 + Math.cos(an) * rr} cy={s.y1 + Math.sin(an) * rr} r={4 * sc * (1 - a)} fill={i % 2 ? GOLD : '#fff'} stroke={INK} strokeWidth={1.2 * sc} />; })}
					<g transform={`translate(${s.x1} ${s.y1 - (24 + a * 26) * sc}) scale(${badge * sc})`}>
						<rect x={-58} y={-17} width={116} height={32} rx={10} fill="#fff" stroke={INK} strokeWidth={3.5} />
						<text x={0} y={7} textAnchor="middle" fill={INK} style={{fontFamily: LILITA, fontSize: 21}}>{txt}</text>
					</g>
				</g>
			);
		})}
	</g>
);

// camera targets
const fit = (bx: [number, number, number, number], pad = 1.18, zMax = 4.5): WCam => {
	const w = Math.max(60, bx[2] - bx[0]) * pad, h = Math.max(40, bx[3] - bx[1]) * pad;
	const z = Math.max(0.5, Math.min(zMax, Math.min(1920 / w, 1080 / h)));
	return {x: (bx[0] + bx[2]) / 2, y: (bx[1] + bx[3]) / 2 + 10 / z, z};
};
const WORLD_CAM: WCam = {x: 1915, y: 900, z: 0.56};
const camTarget = (b: (typeof BEATS)[number]): WCam => {
	const c = b.cam;
	if (c === 'world') return WORLD_CAM;
	if ('x' in c) return c;
	if ('box' in c) return fit(c.box);
	const idx = c.k.map((k) => TI[k]);
	let ids: number[] = [];
	if (c.own) {
		const e1 = typeof b.ev === 'number' ? b.ev : b.ev[1];
		const e0 = typeof b.ev === 'number' ? b.ev : b.ev[0];
		for (const e of [e0, e1]) { const own = ownersAt(e); for (const t of idx) ids = ids.concat(cellsOf(own, t)); }
	}
	let bx: [number, number, number, number] = ids.length ? boxOfCells(ids) : [1e9, 1e9, -1e9, -1e9];
	if (!c.own || !ids.length) for (const t of idx) { const q = TBOX[t]; bx = [Math.min(bx[0], q[0]), Math.min(bx[1], q[1]), Math.max(bx[2], q[2]), Math.max(bx[3], q[3])]; }
	// very wide empires (wrapping the map): fall back to the world view
	if (bx[2] - bx[0] > 2600) return WORLD_CAM;
	return fit(bx, c.pad ?? 1.06, c.zMax ?? 6.5);
};
const TARGETS = BEATS.map(camTarget);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const camAt = (f: number): WCam => {
	let i = BEATS.findIndex((b) => f < b.st + b.len);
	if (i < 0) i = BEATS.length - 1;
	const b = BEATS[i], u = f - b.st;
	const prev = i > 0 ? TARGETS[i - 1] : TARGETS[0];
	const tgt = TARGETS[i];
	const tr = Math.min(F(1.3), Math.round(b.len * 0.55));
	const k = easeInOut(u / tr);
	// log-space zoom, plus a slow constant push-in so the map never stands still
	let z = Math.exp(lerp(Math.log(prev.z * 1.04), Math.log(tgt.z), k)) * (1 + 0.1 * easeInOut(u / b.len));
	let x = lerp(prev.x, tgt.x, k), y = lerp(prev.y, tgt.y, k);
	// close-up: when an elimination card appears, dive towards the fallen capital
	const el = (b.ui ?? []).find((q) => q.t === 'elim') as {t: 'elim'; place: number; at: number; dur?: number} | undefined;
	if (el && typeof b.ev !== 'number') {
		const capXY = G.cap[TEAMS[S.el.find((e) => e[3] === el.place)![1]].k]?.xy;
		const st = F(el.at) - 20, du = F(el.dur ?? 4.5);
		const kin = easeInOut((u - st) / 40) * (1 - easeInOut((u - st - du + 10) / 40));
		if (capXY && kin > 0) {
			const zc = Math.min(7, Math.max(z * 2.2, 3.2));
			x = lerp(x, capXY[0], kin); y = lerp(y, capXY[1], kin); z = Math.exp(lerp(Math.log(z), Math.log(zc), kin));
		}
	}
	return {x, y, z};
};

// ---------------------------------------------------------------- small extra overlays
const RULES: [string, string][] = [['1f5fa', '198 selecciones, 3.467 provincias'], ['26bd', 'Cada día: partidos contra tus vecinos'], ['1f3c6', 'Si ganas, le quitas provincias'], ['1f3df', 'Si cae tu capital... ¡ELIMINADO!']];
const RuleChip: React.FC<{n: number; u: number; y: number; out: number}> = ({n, u, y, out}) => {
	const a = backOut(u / 12);
	return (
		<div style={{position: 'absolute', left: 960, top: y, transform: `translateX(-50%) scale(${a}) translateY(${out * -30}px)`, opacity: 1 - out, display: 'flex', alignItems: 'center', gap: 14, padding: '10px 26px 10px 12px', borderRadius: 18, background: CREAM, border: `5px solid ${INK}`, boxShadow: '0 7px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>
			<span style={{width: 52, height: 52, borderRadius: 26, background: n === 3 ? '#C8102E' : GOLD, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile(`emoji/${RULES[n][0]}.svg`)} style={{width: 30, height: 30}} /></span>
			<span style={{fontFamily: LILITA, fontSize: 40, color: n === 3 ? '#C8102E' : INK}}>{RULES[n][1]}</span>
		</div>
	);
};
const StartBtn: React.FC<{u: number}> = ({u}) => {
	const press = u > F(4.6) ? Math.max(0.92, 1 - (u - F(4.6)) / 30) : 1;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center', opacity: 1 - clamp01((u - F(5.4)) / 12)}}>
			<div style={{transform: `scale(${backOut(u / 16) * press})`, padding: '18px 60px', borderRadius: 22, background: '#1E9E57', border: `6px solid ${INK}`, boxShadow: '0 10px 0 rgba(0,0,0,0.4)'}}><T size={72}>▶ EMPEZAR</T></div>
		</div>
	);
};
const Rewind: React.FC<{u: number; len: number}> = ({u, len}) => (
	<AbsoluteFill style={{pointerEvents: 'none'}}>
		<div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 6px)', opacity: 0.7}} />
		<div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center', opacity: Math.min(clamp01(u / 8), 1 - clamp01((u - len + 10) / 10))}}>
			<T size={110} color={GOLD} style={{transform: `skewX(-8deg)`}}>◀◀ REBOBINANDO</T>
		</div>
	</AbsoluteFill>
);
const EloDemo: React.FC<{u: number; len: number}> = ({u, len}) => {
	const pOut = easeInOut((u - len + 14) / 14);
	const p = 1 / (1 + Math.pow(10, -((2331 - 1135) * 0.6) / 650));
	const w = easeOut((u - 40) / 50);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: 1 - pOut}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 60, transform: `scale(${backOut(u / 16)})`}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}><Ball k="ESP" d={170} mood="smug" /><T size={44}>España</T><div style={{padding: '3px 14px', borderRadius: 10, background: '#fff', border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 30, color: INK}}>Elo 2331</div></div>
				<T size={80} color={GOLD}>VS</T>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}><Ball k="AND" d={170} mood="scared" /><T size={44}>Andorra</T><div style={{padding: '3px 14px', borderRadius: 10, background: '#fff', border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 30, color: INK}}>Elo 1135</div></div>
			</div>
			<div style={{width: 900, height: 58, borderRadius: 16, overflow: 'hidden', border: `5px solid ${INK}`, display: 'flex', boxShadow: '0 6px 0 rgba(0,0,0,0.35)', opacity: clamp01((u - 30) / 10)}}>
				<div style={{width: `${(0.5 + (p - 0.5) * w) * 100}%`, background: '#E8394A', display: 'flex', alignItems: 'center', paddingLeft: 14}}><span style={{fontFamily: LILITA, fontSize: 32, color: '#fff'}}>{Math.round((0.5 + (p - 0.5) * w) * 100)} %</span></div>
				<div style={{flex: 1, background: '#D0103A55', backgroundColor: '#F2C94C', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 14}}><span style={{fontFamily: LILITA, fontSize: 32, color: INK}}>{Math.round((1 - (0.5 + (p - 0.5) * w)) * 100)} %</span></div>
			</div>
		</div>
	);
};
const SubBtn: React.FC<{u: number; len: number}> = ({u, len}) => {
	const click = u > F(3.2);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', opacity: 1 - clamp01((u - len + 12) / 12)}}>
			<div style={{transform: `scale(${backOut(u / 14) * (click && u < F(3.5) ? 0.93 : 1)})`, padding: '10px 34px', borderRadius: 18, background: click ? '#5A5F6E' : '#C8102E', border: `6px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,0.4)'}}><T size={60}>{click ? '✔ SUSCRITO' : 'SUSCRÍBETE'}</T></div>
		</div>
	);
};
const Four: React.FC<{u: number; len: number; ev: number}> = ({u, len, ev}) => {
	const own = ownersAt(ev);
	const ks = ['ESP', 'ENG', 'COL', 'ARG'];
	const pOut = easeInOut((u - len + 14) / 14);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: 1 - pOut}}>
			<div style={{transform: `scale(${backOut(u / 14)})`}}><T size={90} color={GOLD}>QUEDAN 4</T></div>
			<div style={{display: 'flex', gap: 46}}>
				{ks.map((k, i) => {
					const a = backOut((u - 16 - i * 10) / 14);
					const pc = (countOf(own, TI[k]) / own.length) * 100;
					return (
						<div key={k} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, transform: `scale(${a})`}}>
							<Ball k={k} d={190} mood={k === 'ARG' ? 'angry' : 'cool'} />
							<T size={46}>{TEAMS[TI[k]].es}</T>
							<div style={{padding: '4px 16px', borderRadius: 12, background: CREAM, border: `4px solid ${INK}`, fontFamily: LILITA, fontSize: 36, color: INK}}>{Math.round(pc)} %</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};
const Duel: React.FC<{ev: number; u: number}> = ({ev, u}) => {
	const own = ownersAt(ev);
	const a = countOf(own, TI.ARG), e = countOf(own, TI.ESP);
	const pa = a / (a + e);
	return (
		<div style={{position: 'absolute', left: 640, right: 640, top: 112, opacity: easeOut(u / 12)}}>
			<div style={{display: 'flex', height: 54, borderRadius: 16, overflow: 'hidden', border: `5px solid ${INK}`, boxShadow: '0 6px 0 rgba(0,0,0,0.35)'}}>
				<div style={{width: `${pa * 100}%`, background: '#74ACDF', display: 'flex', alignItems: 'center', paddingLeft: 12, gap: 8}}><Flag f="ar" w={46} r={3} /><span style={{fontFamily: LILITA, fontSize: 32, color: INK}}>{Math.round(pa * 100)}%</span></div>
				<div style={{flex: 1, background: '#E8394A', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 12, gap: 8}}><span style={{fontFamily: LILITA, fontSize: 32, color: '#fff'}}>{Math.round((1 - pa) * 100)}%</span><Flag f="es" w={46} r={3} /></div>
			</div>
		</div>
	);
};
const Winner: React.FC<{u: number; len: number}> = ({u, len}) => {
	const pOut = easeInOut((u - len + 14) / 14);
	const conf = Array.from({length: 70}, (_, i) => i);
	return (
		<AbsoluteFill style={{opacity: 1 - pOut}}>
			{conf.map((i) => {
				const x = (i * 137.5) % 1920, sp = 4 + (i % 7), y = -40 + ((u * sp + i * 53) % 1200);
				return <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 22, background: i % 3 === 0 ? '#74ACDF' : i % 3 === 1 ? '#fff' : GOLD, transform: `rotate(${u * 6 + i * 40}deg)`, border: `2px solid ${INK}`}} />;
			})}
			<div style={{position: 'absolute', left: 0, right: 0, top: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
				<div style={{transform: `scale(${backOut(u / 16)})`}}><Ball k="ARG" d={300} mood="love" /></div>
				<div style={{transform: `scale(${backOut((u - 10) / 16)}) rotate(-2deg)`}}><T size={120} color={GOLD}>¡ARGENTINA GANA!</T></div>
				<div style={{transform: `scale(${backOut((u - 20) / 16)})`, padding: '6px 24px', borderRadius: 14, background: CREAM, border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: 40, color: INK}}>198 → 1 · DÍA {S.days}</div>
			</div>
		</AbsoluteFill>
	);
};
const Cta: React.FC<{u: number}> = ({u}) => {
	const click = u > F(5.2);
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
			<div style={{transform: `scale(${backOut(u / 16)})`, padding: '10px 30px', borderRadius: 18, background: '#C8102E', border: `6px solid ${INK}`, boxShadow: '0 8px 0 rgba(0,0,0,0.4)'}}><T size={64}>{click ? '✔ SUSCRITO' : 'SUSCRÍBETE'}</T></div>
			<div style={{transform: `scale(${backOut((u - 12) / 16)})`, padding: '8px 22px', borderRadius: 14, background: CREAM, border: `5px solid ${INK}`, fontFamily: LILITA, fontSize: 40, color: INK}}>¿Qué simulación quieres en el próximo vídeo?</div>
		</div>
	);
};

// ---------------------------------------------------------------- per-frame derived state
const elimFrames: {f: number; e: (typeof S.el)[number]}[] = [];
for (const b of BEATS) {
	if (typeof b.ev === 'number' || b.ev[1] < b.ev[0]) continue;
	for (const e of S.el) {
		const [a, c] = b.ev;
		if (e[4] >= a && e[4] < c) {
			// first frame where evAt passes e[4]+1
			let lo = 0, hi = b.len;
			while (lo < hi) { const m = (lo + hi) >> 1; if (evAt(b, m) >= e[4] + 1) hi = m; else lo = m + 1; }
			elimFrames.push({f: b.st + lo, e});
		}
	}
}
elimFrames.sort((x, y) => x.f - y.f);

const beatAt = (f: number) => {
	let i = BEATS.findIndex((b) => f < b.st + b.len);
	if (i < 0) i = BEATS.length - 1;
	return {b: BEATS[i], i, u: f - BEATS[i].st};
};

export const Video198: React.FC = () => {
	const f = useCurrentFrame();
	const {b, i, u} = beatAt(f);
	const ev = evAt(b, u);
	const cam = camAt(f);
	const own = ownersAt(Math.floor(ev));
	// HUD values
	const alive = typeof b.ev !== 'number' && b.ev[1] < b.ev[0] ? aliveAfter(ev) : aliveAfter(ev);
	const past = elimFrames.filter((x) => x.f <= f);
	const lastE = past.length ? past[past.length - 1] : undefined;
	const flash = lastE ? Math.max(0, 1 - (f - lastE.f) / 24) : 0;
	const tick = past.slice(-4).reverse().map((x) => ({l: x.e[1], w: x.e[2], place: x.e[3], age: f - x.f}));
	const hudOn = true;
	const hudP = clamp01((f - 20) / 20);
	const day = dayAt(ev);
	// days per second for the speed label
	const sp = typeof b.ev === 'number' ? 0 : Math.abs(dayAt(b.ev[1]) - dayAt(b.ev[0])) / b.d;
	// faces: mood overrides; speaking faces talk
	const faceOv: Record<string, FaceOv> = {};
	for (const [k, m] of Object.entries(b.faces ?? {})) faceOv[k] = {mood: m, size: b.big?.includes(k) ? 1.6 : 1.15};
	for (const k of b.big ?? []) faceOv[k] = {...(faceOv[k] ?? {mood: 'neutral'}), size: 1.6};
	const speaking: {id: string; k: string; s: number; e: number}[] = (b.say ?? []).map(([id, k, at]) => ({id, k, s: F(at), e: F(at + (VOD[id] ?? 2)) + 24}));
	for (const sp_ of speaking) if (u >= sp_.s && u < sp_.e - 24) faceOv[sp_.k] = {...(faceOv[sp_.k] ?? {mood: 'happy'}), talk: 0.5 + 0.5 * Math.sin(u * 0.9), size: Math.max(1.5, faceOv[sp_.k]?.size ?? 1)};
	const shots = shotsAt(ev, rateOf(b), cam, own);
	for (const sh of shots) {
		if (sh.age >= 0) continue;
		const k = TEAMS[sh.w].k;
		const L = Math.hypot(sh.x1 - sh.x0, sh.y1 - sh.y0) || 1;
		faceOv[k] = {...(faceOv[k] ?? {mood: 'angry'}), look: [(sh.x1 - sh.x0) / L, (sh.y1 - sh.y0) / L]};
	}
	// stamps "¡FUERA!" on the map for fresh eliminations
	const stamps = past.filter((x) => f - x.f < 50).map((x) => ({x: G.cap[TEAMS[x.e[1]].k]?.xy ?? G.cells[0].c, age: f - x.f}));
	const top = (
		<g>
			{stamps.map((s, j) => {
				const sc = (1 + 1.2 * Math.max(0, 1 - s.age / 8)) / cam.z;
				return (
					<g key={j} transform={`translate(${s.x[0]} ${s.x[1]}) scale(${sc}) rotate(-12)`} opacity={1 - clamp01((s.age - 36) / 14)}>
						<rect x={-78} y={-30} width={156} height={56} rx={12} fill="#fff" fillOpacity={0.85} stroke="#C8102E" strokeWidth={7} />
						<text x={0} y={14} textAnchor="middle" fill="#C8102E" style={{fontFamily: LILITA, fontSize: 40}}>¡FUERA!</text>
					</g>
				);
			})}
		</g>
	);
	// recent conquest flash (cells moved in the last ~0.25 s)
	const ui = b.ui ?? [];
	const flashIds: number[] = [];
	if (typeof b.ev !== 'number') {
		const back = evAt(b, Math.max(0, u - 14));
		for (let j = Math.floor(Math.min(back, ev)); j < Math.floor(Math.max(back, ev)) && flashIds.length < 400; j++) flashIds.push(...movedBy(j));
	}
	return (
		<AbsoluteFill style={{background: '#2A72BA'}}>
			<Fonts />
			<SimMap cam={cam} ev={ev} faceOv={faceOv} dim={(b.dim ?? 0) * clamp01(u / 12)} top={
				<g>
					{flashIds.length > 0 && <path d={flashIds.map((c) => G.cells[c].d).join('')} fill="#fff" opacity={0.35} />}
					<Shots shots={shots} z={cam.z} />
					{top}
				</g>
			} />
			{hudOn && <Counter alive={alive} last={lastE?.e[1]} flash={flash} p={hudP} />}
			{hudOn && <StatusBar day={day} speed={sp * 86400} mode={b.mode ?? 'sim'} p={hudP} />}
			{hudOn && !ui.some((x) => x.t === 'duel') && <Ticker items={tick.filter((x) => x.age < 600)} p={1} />}
			{ui.map((x, j) => {
				const len = b.len;
				switch (x.t) {
					case 'title': return <BigTitle key={j} u={u} dur={len} />;
					case 'rew': return <Rewind key={j} u={u} len={len} />;
					case 'rules': return <Rules key={j} u={u} dur={len} />;
					case 'thousand': return <Thousand key={j} u={u} dur={len} n={STATS.n} wins={STATS.wins as [string, number][]} />;
					case 'start': return <StartBtn key={j} u={u} />;
					case 'rule': { const st = F(x.at); if (u < st) return null; const stack = ui.filter((y) => y.t === 'rule').indexOf(x); return <RuleChip key={j} n={x.n} u={u - st} y={150 + stack * 84} out={clamp01((u - len + 10) / 10)} />; }
					case 'ch': return <Chapter key={j} n={x.n} title={x.title} u={u} dur={len} />;
					case 'grid': { const dead = new Set(S.el.filter((e) => e[4] < ev).map((e) => e[1])); return <AliveGrid key={j} u={u} dur={len} dead={dead} alive={aliveAfter(ev)} />; }
					case 'elim': {
						const e = ELX(x.place); const m = S.ev[e[4]];
						const st = F(x.at), du = F(x.dur ?? 4.5);
						if (u < st || u > st + du) return null;
						return <ElimCard key={j} l={e[1]} w={e[2]} place={e[3]} score={`${TEAMS[m[1]].k} ${m[3]}-${m[4]} ${TEAMS[m[2]].k}`} days={Math.max(1, e[0])} u={u - st} dur={du} />;
					}
					case 'vs': { const st = F(x.at), du = F(x.dur); if (u < st || u > st + du) return null; return <VSCard key={j} a={x.a} b={x.b} ga={x.ga} gb={x.gb} at={F((x.score ?? 3) - x.at)} u={u - st} dur={du} moods={x.moods ?? [faceOv[x.a]?.mood ?? 'angry', faceOv[x.b]?.mood ?? 'angry']} />; }
					case 'four': return <Four key={j} u={u} len={len} ev={ev} />;
					case 'elo': return <EloDemo key={j} u={u} len={len} />;
					case 'sub': return <SubBtn key={j} u={u} len={len} />;
					case 'top': { const cnt = new Map<number, number>(); for (let c = 0; c < own.length; c++) cnt.set(own[c], (cnt.get(own[c]) ?? 0) + 1); const rows = [...cnt.entries()].sort((a2, b2) => b2[1] - a2[1]).slice(0, 8).map(([t, n]) => ({t, n})); return <TopEmp key={j} u={u} dur={len} rows={rows} day={day} />; }
					case 'duel': return <Duel key={j} u={u} ev={ev} />;
					case 'winner': return <Winner key={j} u={u} len={len} />;
					case 'share': return <ShareChart key={j} u={u} dur={len} keys={['ARG', 'ESP', 'ENG', 'COL', 'MEX']} />;
					case 'rank': return <Ranking key={j} u={u} dur={len} page={x.page} />;
					case 'cta': return <Cta key={j} u={u} />;
					default: return null;
				}
			})}
			{(b.cap ?? []).map(([text, hl, at = 0, du = b.d], j) => {
				const st = F(at), len = F(du);
				if (u < st || u > st + len) return null;
				return <Caption key={j} text={text} hl={hl} u={u - st} dur={len} />;
			})}
			{speaking.map((s) => {
				if (u < s.s || u > s.e) return null;
				const t = TI[s.k];
				const p = faceAnchor(own, t) ?? G.cap[s.k]?.xy ?? [cam.x, cam.y];
				const sx = 960 + (p[0] - cam.x) * cam.z, sy = 540 + (p[1] - cam.y) * cam.z;
				const pIn = backOut((u - s.s) / 10), pOut = clamp01((u - s.e + 8) / 8);
				const line = (VO_TEXT as Record<string, string>)[s.id] ?? '';
				return <Bubble key={s.id + s.s} x={sx} y={sy - 30} text={line} p={pIn * (1 - pOut)} />;
			})}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- audio cues for the mixer (frames)
export const v198Cues = () => {
	const sfx: [number, string, number][] = [];
	const music: [number, string][] = [];
	for (const b of BEATS) {
		if (b.music) music.push([b.st, b.music]);
		for (const [at, n, v] of b.sfx ?? []) sfx.push([b.st + F(at), n, v]);
		for (const x of b.ui ?? []) {
			if (x.t === 'elim') { sfx.push([b.st + F(x.at), 'sfx2/WhooshSmall_03', 0.35]); sfx.push([b.st + F(x.at) + 34, 'slap', 0.45]); }
			if (x.t === 'vs') { sfx.push([b.st + F(x.at), 'sfx2/WhooshMedium_03', 0.4]); sfx.push([b.st + F(x.at) + 14, 'boom', 0.3]); sfx.push([b.st + F(x.score ?? 3), 'kick', 0.5]); }
			if (x.t === 'ch') sfx.push([b.st + 4, 'bong', 0.35]);
			if (x.t === 'grid') sfx.push([b.st + 10, 'sfx3/appear', 0.35]);
		}
		for (const [id, , at] of b.say ?? []) { sfx.push([b.st + F(at) - 6, 'pop_2', 0.25]); sfx.push([b.st + F(at), 'VO:' + id, 1]); }
	}
	let lastK = -99;
	for (const b of BEATS) {
		const r = rateOf(b);
		if (r <= 0 || typeof b.ev === 'number') continue;
		for (let u = 0; u < b.len; u += 2) {
			const e0 = evAt(b, u), e1 = evAt(b, u + 2);
			for (let j = Math.floor(e0); j < Math.floor(e1); j++) {
				const e = S.ev[j]; if (!e || e[5] < 0 || !e[6].length) continue;
				const f = b.st + u; if (f - lastK < 14) continue;
				const cam = camAt(f); const t = G.cells[e[6][0]].c;
				const sx = 960 + (t[0] - cam.x) * cam.z, sy = 540 + (t[1] - cam.y) * cam.z;
				if (sx < 40 || sx > 1880 || sy < 60 || sy > 1020) continue;
				sfx.push([f, 'kick', 0.14]); lastK = f;
			}
		}
	}
	let lastF = -99;
	for (const x of elimFrames) if (x.f - lastF > 9) { sfx.push([x.f, x.f % 2 ? 'pop_3' : 'pop_4', 0.3]); lastF = x.f; }
	return {sfx: sfx.sort((a, b) => a[0] - b[0]), music, total: TOTAL};
};
