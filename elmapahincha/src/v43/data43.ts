import opp from './opp.json';

// From México's point of view. Internal keys: PAN = nunca le ganó, MIE = bestia negra, RES = igualados, SIN = dominado
export type Cat = 'PAN' | 'MIE' | 'RES' | 'SIN';
// ow = rival wins (México losses), ol = rival losses (México wins)
export type Opp = {n: string; flag: string; p: number; ow: number; d: number; ol: number; gf: number; ga: number; first: string; last: [number, number, string, string]; cat: Cat};
export const OPP = opp as unknown as Record<string, Opp>;

export const CAT_COL: Record<Cat, string> = {PAN: '#E8394A', MIE: '#FF9B21', RES: '#9B5DE5', SIN: '#3DB86B'};
export const CAT_DARK: Record<Cat, string> = {PAN: '#A61E2D', MIE: '#C46A00', RES: '#6232A8', SIN: '#1F7E43'};
export const CAT_NAME: Record<Cat, string> = {PAN: 'NUNCA LE GANÓ', MIE: 'BESTIA NEGRA', RES: 'IGUALADOS', SIN: 'DOMINADO'};
export const CAT_SHORT: Record<Cat, string> = {PAN: 'NUNCA', MIE: 'BESTIA NEGRA', RES: 'IGUALADOS', SIN: 'DOMINADO'};
export const CAT_STAMP: Record<Cat, string> = {PAN: '¡NUNCA LE HA GANADO!', MIE: '¡BESTIA NEGRA!', RES: '¡EMPATE TÉCNICO!', SIN: '¡DOMINADO!'};
export const CAT_RULE: Record<Cat, string> = {
	PAN: 'México nunca le ha ganado',
	MIE: 'Le ha ganado más veces a México',
	RES: 'Mismas victorias que derrotas',
	SIN: 'México le gana más veces',
};

export const NAME: Record<string, string> = {
	BRA: 'Brasil', ARG: 'Argentina', URY: 'Uruguay', COL: 'Colombia', CHL: 'Chile', PRY: 'Paraguay', PER: 'Perú', VEN: 'Venezuela', ECU: 'Ecuador', BOL: 'Bolivia',
	MEX: 'México', USA: 'Estados Unidos', CAN: 'Canadá', CRI: 'Costa Rica', HND: 'Honduras', PAN: 'Panamá', SLV: 'El Salvador', HTI: 'Haití', PRI: 'Puerto Rico',
	PRT: 'Portugal', FRA: 'Francia', ITA: 'Italia', ENG: 'Inglaterra', SCT: 'Escocia', IRL: 'Irlanda', NIR: 'Irlanda del Norte', WLS: 'Gales', NLD: 'Países Bajos', DEU: 'Alemania',
	CHE: 'Suiza', AUT: 'Austria', BEL: 'Bélgica', LUX: 'Luxemburgo', LIE: 'Liechtenstein', AND: 'Andorra', SMR: 'San Marino', MLT: 'Malta', FRO: 'Islas Feroe', CYP: 'Chipre',
	DNK: 'Dinamarca', SWE: 'Suecia', NOR: 'Noruega', ISL: 'Islandia', FIN: 'Finlandia', EST: 'Estonia', LVA: 'Letonia', LTU: 'Lituania', BLR: 'Bielorrusia', UKR: 'Ucrania', RUS: 'Rusia',
	POL: 'Polonia', CZE: 'Chequia', SVK: 'Eslovaquia', HUN: 'Hungría', ROU: 'Rumanía', BGR: 'Bulgaria', HRV: 'Croacia', SRB: 'Serbia', BIH: 'Bosnia', SVN: 'Eslovenia', MKD: 'Macedonia del Norte',
	ALB: 'Albania', KOS: 'Kosovo', GRC: 'Grecia', TUR: 'Turquía', GEO: 'Georgia', ARM: 'Armenia', AZE: 'Azerbaiyán', ISR: 'Israel',
	JPN: 'Japón', KOR: 'Corea del Sur', CHN: 'China', SAU: 'Arabia Saudí', IRN: 'Irán', IRQ: 'Irak', JOR: 'Jordania', AUS: 'Australia', NZL: 'Nueva Zelanda', PYF: 'Tahití',
	MAR: 'Marruecos', DZA: 'Argelia', TUN: 'Túnez', EGY: 'Egipto', NGA: 'Nigeria', ZAF: 'Sudáfrica', CIV: 'Costa de Marfil', GNQ: 'Guinea Ecuatorial', CPV: 'Cabo Verde',
};

// ------------------------------------------------------------ script
export type Line = {who: 'opp' | 'hero'; text: string};
export type Focus = {kind: 'focus'; k: string; region: string; tab: string; dato: string; lines: Line[]};
export type Group = {kind: 'group'; region: string; title: string; keys: string[]; say: string};
export type Cta = {kind: 'cta'; region: string; left: string};
export type Entry = Focus | Group | Cta;
const F = (k: string, region: string, tab: string, dato: string, opp: string, hero: string): Focus => ({kind: 'focus', k, region, tab, dato, lines: [{who: 'opp', text: opp}, {who: 'hero', text: hero}]});
const G = (region: string, title: string, keys: string[], say: string): Group => ({kind: 'group', region, title, keys, say});
const SA = 'SUDAMÉRICA', NA = 'CONCACAF', EU = 'EUROPA', AS = 'ASIA Y OCEANÍA', AF = 'ÁFRICA';
Object.assign(NAME, {ESP: 'España', NIC: 'Nicaragua', ETH: 'Etiopía', SUR: 'Surinam', LBN: 'Líbano', FJI: 'Fiyi', MTQ: 'Martinica', YEM: 'Yemen', LBR: 'Liberia', DMA: 'Dominica', KNA: 'San Cristóbal y Nieves', COD: 'RD del Congo', AGO: 'Angola', GLP: 'Guadalupe', BLZ: 'Belice', PRK: 'Corea del Norte', GMB: 'Gambia', GUY: 'Guyana', DOM: 'República Dominicana', TTO: 'Trinidad y Tobago', GTM: 'Guatemala', HND: 'Honduras', JAM: 'Jamaica', CUB: 'Cuba', VCT: 'San Vicente', CUW: 'Curazao', BMU: 'Bermudas', SWE: 'Suecia', ROU: 'Rumanía', BLR: 'Bielorrusia', SVN: 'Eslovenia', LUX: 'Luxemburgo', ISR: 'Israel', HRV: 'Croacia', DNK: 'Dinamarca', SRB: 'Serbia', CZE: 'Chequia', IRL: 'Irlanda', ISL: 'Islandia', QAT: 'Catar', UZB: 'Uzbekistán', JOR: 'Jordania', KWT: 'Kuwait', IRQ: 'Irak', TUN: 'Túnez', LBY: 'Libia', GHA: 'Ghana', CMR: 'Camerún', SEN: 'Senegal', CIV: 'Costa de Marfil', DZA: 'Argelia', EGY: 'Egipto', NGA: 'Nigeria', ZAF: 'Sudáfrica'});

export const SCRIPT: Entry[] = [
	F('USA', NA, 'EL GRAN RIVAL', '76 partidos: México gana 36 y Estados Unidos 24. Pero el último, en octubre de 2026, lo perdió 3-0 en Glendale', '¡Te eché del Mundial 2002!', '¡Y yo te gano 36 a 24!'),
	F('CRI', NA, 'LOS TICOS', '57 partidos y solo 6 derrotas. En 1975 le metió un 7-0 en Ciudad de México', '¡Te he empatado 20 veces!', '¡Y yo te gano 31 a 6!'),
	F('HND', NA, 'LA H', 'México gana 28 de 46. Pero en 2001 Honduras le ganó 3-1 en San Pedro Sula, en la clasificación para el Mundial', '¡En San Pedro Sula te gano!', '¡Y yo te metí ocho en 1935!'),
	F('CAN', NA, 'EL VECINO DEL NORTE', '35 partidos y solo 4 derrotas. En la Copa Oro 1993 le metió un 8-0 en Ciudad de México', '¡En la Copa Oro 2000 te eché!', '¡Y yo te metí ocho en el 93!'),
	F('JAM', NA, 'LOS REGGAE BOYZ', 'México gana 22 de 32. En noviembre de 2026 Jamaica le ganó 3-2 en Kingston, pero tres días después perdió 1-0', '¡Te gané hace nada!', '¡Y a los tres días me vengué!'),
	F('PAN', NA, 'LOS CANALEROS', 'Solo 2 derrotas en 28 partidos, las dos 2-1 en la Copa Oro 2013. Pero México ganó la final de la Copa Oro 2023 (1-0)', '¡En 2013 te gané dos veces!', '¡Y yo la final de la Copa Oro!'),
	G(NA, 'CENTROAMÉRICA Y CARIBE', ['SLV', 'GTM', 'TTO', 'HTI', 'CUB', 'VCT', 'CUW', 'BMU'], '¡A San Vicente le metí once!'),
	F('BRA', SA, 'LA PENTACAMPEONA', 'Brasil gana 25 de 42. Pero en la final de la Copa Confederaciones 1999, en el Azteca, México ganó 4-3', '¡Te eché del Mundial 2018!', '¡Y yo te gané una final en el 99!'),
	F('ARG', SA, 'LA ALBICELESTE', '31 partidos y solo 4 victorias. Argentina le eliminó en los Mundiales de 2006 y 2010', '¡Te eché de dos Mundiales!', '¡En la Copa del 2004 te gané!'),
	F('CHL', SA, 'LA ROJA', 'Chile gana 13 y México 12. En la Copa América Centenario 2016 le metió un 7-0 en Santa Clara', '¡En 2016 te metí siete!', '¡Pero te he ganado doce!'),
	F('COL', SA, 'LOS CAFETEROS', 'Empate perfecto: 10 victorias, 10 empates y 10 derrotas. En 2025 Colombia ganó 4-0 en Arlington', '¡En 2025 te metí cuatro!', '¡Y estamos 10 a 10!'),
	F('URY', SA, 'LA CELESTE', 'Otro empate perfecto: 8, 8 y 8. México le ganó 3-1 en la Copa América 2016, pero en 2024 perdió 4-0 en Denver', '¡En 2024 te metí cuatro!', '¡Y estamos 8 a 8!'),
	G(SA, 'EL RESTO DE SUDAMÉRICA', ['PER', 'PRY', 'ECU', 'BOL', 'VEN'], '¡A Paraguay le metí siete!'),
	{kind: 'cta', region: EU, left: 'Ahora, Europa'},
	F('ESP', EU, 'LA CAMPEONA DEL MUNDO', 'Nunca le ha ganado: 3 empates y 4 derrotas. En los Juegos Olímpicos de 1928 España le metió siete', '¡Nunca me has ganado!', '¡En 2010 te empaté en casa!'),
	F('PRT', EU, 'LA DE CRISTIANO', 'Nunca le ha ganado: 3 empates y 3 derrotas. En marzo de 2026 reabrieron el Azteca con un 0-0', '¡Te gané en el Mundial 2006!', '¡En el Azteca no pasaste del 0-0!'),
	F('DEU', EU, 'LA MÁQUINA', 'Alemania gana 5 y México 2. Pero en el Mundial 2018, en Moscú, México le ganó 1-0 con gol de Lozano', '¡En el 78 te metí seis!', '¡Y yo te gané en Rusia 2018!'),
	F('ITA', EU, 'LA AZZURRA', 'Una sola victoria en 12 partidos: 2-1 en Bruselas en 2010. En el Mundial 70 Italia le eliminó con un 4-1', '¡Te eché de tu Mundial 70!', '¡Y en 2010 te gané!'),
	F('ENG', EU, 'LOS INVENTORES', 'Inglaterra gana 8 de 11. En los octavos del Mundial 2026 le eliminó en el Azteca con un 3-2', '¡Te eché de tu propio Mundial!', '¡Y te gané en el 59 y el 85!'),
	F('FRA', EU, 'LES BLEUS', 'Francia gana 5 de 7. Pero en el Mundial 2010 México le ganó 2-0 en Polokwane', '¡En el Mundial 30 te gané!', '¡Y yo en el Mundial 2010!'),
	F('NLD', EU, 'LA NARANJA', 'Igualados: 4 victorias, 1 empate y 4 derrotas. Países Bajos le eliminó en el Mundial 2014 (2-1)', '¡Te eché del Mundial 2014!', '¡Y te gané tres en Ámsterdam!'),
	F('SWE', EU, 'LOS VIKINGOS', 'Suecia gana 6 de 11. En el Mundial 2018 le metió un 3-0 en Ekaterimburgo', '¡En Rusia te metí tres!', '¡En el 94 te gané!'),
	G(EU, 'LOS QUE NUNCA HA PODIDO GANAR', ['ROU', 'BLR', 'SVN', 'LUX', 'ISR'], '¡Cinco más que se me resisten!'),
	G(EU, 'EL RESTO DE EUROPA', ['CHE', 'HRV', 'DNK', 'RUS', 'POL', 'BEL', 'SRB', 'CZE', 'IRL', 'ISL'], '¡A Serbia le metí cinco en 2026!'),
	{kind: 'cta', region: AS, left: 'Quedan Asia, Oceanía y África'},
	F('QAT', AS, 'LA SORPRESA DE 2023', 'Solo un partido: Copa Oro 2023, en Santa Clara. Catar jugaba como invitada y ganó 1-0', '¡Un partido, una victoria!', '¡Ya me vengaré!'),
	F('KOR', AS, 'LOS GUERREROS TAEGUK', 'México gana 9 de 15. En el Mundial 2026 le ganó 1-0 en Zapopan', '¡En 2001 te gané!', '¡Y yo en tres Mundiales!'),
	F('AUS', AS, 'LOS SOCCEROOS', 'Australia gana 2, México 1 y 3 empates. La única victoria: 1-0 en Pasadena en mayo de 2026', '¡Te gané en dos Confederaciones!', '¡Y en 2026 por fin te gané!'),
	G(AS, 'LOS EMPATES QUE DUELEN', ['UZB', 'JOR', 'KWT'], 'Tres empates y ninguna victoria'),
	G(AS, 'ASIA Y OCEANÍA', ['JPN', 'SAU', 'IRN', 'NZL', 'CHN', 'IRQ'], '¡A Arabia Saudí le metí cinco!'),
	F('TUN', AF, 'EL DEBUT AFRICANO', 'Solo un partido: el Mundial 1978. Túnez ganó 3-1 en Rosario, la primera victoria de un africano en un Mundial', '¡Hice historia contra ti!', '¡Fue hace casi 50 años!'),
	G(AF, 'EL ÚLTIMO DE LA LISTA', ['LBY'], 'Libia me ganó 3-1 en 1985'),
	G(AF, 'ÁFRICA', ['NGA', 'ZAF', 'GHA', 'CMR', 'EGY', 'DZA', 'SEN', 'CIV'], '¡A Ghana le he ganado los cuatro!'),
];
