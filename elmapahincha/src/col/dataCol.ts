import opp from './opp.json';

// From Colombia's point of view. PAN = never beat Spain, MIE = beats Spain < 1 in 4, RES = beats it sometimes, SIN = wins >= losses
export type Cat = 'PAN' | 'MIE' | 'RES' | 'SIN';
// ow = rival wins (Spain losses), ol = rival losses (Spain wins)
export type Opp = {n: string; flag: string; p: number; ow: number; d: number; ol: number; gf: number; ga: number; first: string; last: [number, number, string, string]; cat: Cat};
export const OPP = opp as unknown as Record<string, Opp>;

export const CAT_COL: Record<Cat, string> = {PAN: '#E8394A', MIE: '#FF9B21', RES: '#3DB86B', SIN: '#9B5DE5'};
export const CAT_DARK: Record<Cat, string> = {PAN: '#A61E2D', MIE: '#C46A00', RES: '#1F7E43', SIN: '#6232A8'};
export const CAT_NAME: Record<Cat, string> = {PAN: 'PÁNICO', MIE: 'MIEDO', RES: 'RESPETO', SIN: 'SIN MIEDO'};
export const CAT_STAMP: Record<Cat, string> = {PAN: '¡PÁNICO TOTAL!', MIE: '¡LE TIENE MIEDO!', RES: 'RESPETO', SIN: '¡NO LE TEME!'};
export const CAT_RULE: Record<Cat, string> = {
	PAN: 'Nunca le ha ganado a Colombia',
	MIE: 'Le gana menos de 1 de cada 4 partidos',
	RES: 'Le gana a veces, pero pierde más',
	SIN: 'Le gana tantas o más veces de las que pierde',
};

export const NAME: Record<string, string> = {
	ARG: 'Argentina', BRA: 'Brasil', URY: 'Uruguay', PRY: 'Paraguay', CHL: 'Chile', PER: 'Perú', BOL: 'Bolivia', COL: 'Colombia', ECU: 'Ecuador', VEN: 'Venezuela',
	MEX: 'México', USA: 'Estados Unidos', CAN: 'Canadá', CRI: 'Costa Rica', PAN: 'Panamá', HND: 'Honduras', GTM: 'Guatemala', SLV: 'El Salvador', JAM: 'Jamaica', HTI: 'Haití',
	ENG: 'Inglaterra', SCT: 'Escocia', WLS: 'Gales', IRL: 'Irlanda', NIR: 'Irlanda del Norte', DEU: 'Alemania', FRA: 'Francia', ITA: 'Italia', NLD: 'Países Bajos', ESP: 'España',
	PRT: 'Portugal', CHE: 'Suiza', AUT: 'Austria', POL: 'Polonia', CZE: 'Chequia', SVK: 'Eslovaquia', HUN: 'Hungría', SWE: 'Suecia', DNK: 'Dinamarca', ISL: 'Islandia',
	FIN: 'Finlandia', NOR: 'Noruega', EST: 'Estonia', LVA: 'Letonia', LTU: 'Lituania', UKR: 'Ucrania', RUS: 'Rusia', BEL: 'Bélgica', HRV: 'Croacia', SRB: 'Serbia',
	BIH: 'Bosnia', ROU: 'Rumanía', BGR: 'Bulgaria', AND: 'Andorra', GRC: 'Grecia', TUR: 'Turquía', ISR: 'Israel',
	MAR: 'Marruecos', DZA: 'Argelia', TUN: 'Túnez', EGY: 'Egipto', CMR: 'Camerún', SEN: 'Senegal', NGA: 'Nigeria', GHA: 'Ghana', CIV: 'Costa de Marfil', GIN: 'Guinea',
	GAB: 'Gabón', COD: 'RD Congo', ZMB: 'Zambia', ZWE: 'Zimbabue', TZA: 'Tanzania', ZAF: 'Sudáfrica', CPV: 'Cabo Verde', GNQ: 'Guinea Ecuatorial', ALB: 'Albania', MKD: 'Macedonia del Norte', MLT: 'Malta', LIE: 'Liechtenstein', LUX: 'Luxemburgo', SMR: 'San Marino', FRO: 'Islas Feroe', ARM: 'Armenia', AZE: 'Azerbaiyán', BLR: 'Bielorrusia', KOS: 'Kosovo', SVN: 'Eslovenia', CYP: 'Chipre', GEO: 'Georgia', JOR: 'Jordania', PYF: 'Tahití',
	JPN: 'Japón', KOR: 'Corea del Sur', CHN: 'China', PRK: 'Corea del Norte', HKG: 'Hong Kong', SAU: 'Arabia Saudí', QAT: 'Catar', ARE: 'Emiratos Árabes', IRQ: 'Irak',
	IRN: 'Irán', OMN: 'Omán', IND: 'India', THA: 'Tailandia', MYS: 'Malasia', AUS: 'Australia', NZL: 'Nueva Zelanda',
	UZB: 'Uzbekistán', TTO: 'Trinidad y Tobago', CUW: 'Curazao', PRI: 'Puerto Rico', LBR: 'Liberia', MNE: 'Montenegro', BHR: 'Baréin', KWT: 'Kuwait',
};

// ------------------------------------------------------------ script
export type Line = {who: 'opp' | 'hero'; text: string};
export type Focus = {kind: 'focus'; k: string; region: string; tab: string; dato: string; lines: Line[]};
export type Group = {kind: 'group'; region: string; title: string; keys: string[]; say: string};
export type Cta = {kind: 'cta'; region: string; left: string};
export type Entry = Focus | Group | Cta;
const F = (k: string, region: string, tab: string, dato: string, opp: string, hero: string): Focus => ({kind: 'focus', k, region, tab, dato, lines: [{who: 'opp', text: opp}, {who: 'hero', text: hero}]});
const G = (region: string, title: string, keys: string[], say: string): Group => ({kind: 'group', region, title, keys, say});
const SA = 'SUDAMÉRICA', NA = 'CONCACAF', EU = 'EUROPA', AF = 'ÁFRICA', AS = 'ASIA Y OCEANÍA';

export const SCRIPT: Entry[] = [
	F('ARG', SA, 'LA ALBICELESTE', 'Argentina le gana 21 a 10 en 43 partidos. Pero Colombia le metió un 0-5 histórico en Buenos Aires en 1993', '¡Te gano 21 a 10!', '¡Acuérdate del 5-0!'),
	F('BRA', SA, 'LA PENTACAMPEONA', 'Brasil le gana 22 a 4 en 38 partidos. La última victoria colombiana: 2-1 en Barranquilla en 2023', '¡Te gano 22 a 4!', '¡En Barranquilla mando yo!'),
	F('URY', SA, 'LA CELESTE', 'Uruguay le gana 21 a 13. Pero Colombia le ganó 2-0 en el Mundial 2014 y la eliminó en la semifinal de la Copa América 2024', '¡Te he ganado 21 veces!', '¡Y yo te eché en 2014 y 2024!'),
	F('CHL', SA, 'LA ROJA', 'Chile le gana 15 a 13 en 46 partidos. En 2024, Colombia le metió un 4-0 en Barranquilla', '¡Te gano 15 a 13!', '¡Y yo te metí cuatro!'),
	F('PER', SA, 'LA BLANQUIRROJA', 'Su rival más repetido: 63 partidos. Perú solo le ha ganado 17 y Colombia, 22', '¡Somos viejos conocidos!', '¡Y casi siempre gano yo!'),
	F('PRY', SA, 'LA ALBIRROJA', 'Paraguay le ha ganado 19 de 52... y fue la última selección en ganarle: 1-0 en octubre de 2026', '¡Fui la última en ganarte!', '¡Pero yo te gano 23!'),
	F('ECU', SA, 'LA TRI', 'Ecuador le ha ganado 14 de 50. En 2020, le metió un 6-1 en Quito', '¡Te metí seis en Quito!', '¡Y yo te he ganado 23!'),
	F('VEN', SA, 'LA VINOTINTO', 'Venezuela solo le ha ganado 6 de 42. En 2025, Colombia le metió un 3-6 en Maturín', '¡Te he ganado 6 veces!', '¡Y yo te metí seis!'),
	F('BOL', SA, 'LA VERDE', 'Bolivia le ha ganado 7 de 34. La última, 1-0 en la altura de El Alto en 2024', '¡En la altura mando yo!', '¡Y en Barranquilla, yo!'),
	F('MEX', NA, 'EL TRI', 'Empate perfecto: 10 victorias, 10 empates y 10 derrotas. Pero la final de la Copa América 2001 fue para Colombia (1-0)', '¡Estamos 10 a 10!', '¡Pero la Copa es mía!'),
	F('USA', NA, 'EL ANFITRIÓN', 'Estados Unidos solo le ha ganado 3 de 21. En 2024, Colombia le metió un 5-1 en Maryland', '¡Te gané en el Mundial 94!', '¡Y yo te metí cinco!'),
	F('CRI', NA, 'LOS TICOS', 'Costa Rica le ha ganado 3 de 15. En la Copa América 2024, Colombia ganó 3-0', '¡Te he ganado 3 veces!', '¡Y yo doce!'),
	G(NA, 'NORTE Y CENTROAMÉRICA', ['CAN', 'HND', 'PAN', 'HTI', 'TTO', 'SLV', 'JAM', 'GTM', 'PRI', 'CUW'], '¡Guatemala nunca me ha ganado!'),
	{kind: 'cta', region: EU, left: 'Ahora, Europa'},
	F('ENG', EU, 'LOS INVENTORES', 'Inglaterra nunca ha perdido contra Colombia: 3 victorias y 3 empates. En el Mundial 2018, la eliminó en los penaltis', '¡Nunca me has ganado!', '¡Algún día te pillo!'),
	F('ESP', EU, 'LA CAMPEONA', 'Empate perfecto: 1 victoria, 2 empates y 1 derrota. Colombia ganó 0-1 en Londres en 2024', '¡Soy la campeona del mundo!', '¡Y yo te gané en 2024!'),
	F('DEU', EU, 'LA MÁQUINA', 'Alemania le ha ganado 2 de 5. Pero en 2023 Colombia ganó 0-2 en Gelsenkirchen', '¡Te gano 2 a 1!', '¡Pero el último fue mío!'),
	F('FRA', EU, 'LES BLEUS', 'Francia le gana 4 a 1. La única victoria colombiana: un 2-3 en París en 2018, remontando un 2-0', '¡Te gano 4 a 1!', '¡La remontada de París!'),
	F('POL', EU, 'LOS POLACOS', 'Polonia le ha ganado 2 de 6. Pero en el Mundial 2018, Colombia ganó 0-3', '¡Te he ganado 2 veces!', '¡Y yo te metí tres!'),
	F('CHE', EU, 'LOS SUIZOS', 'Suiza solo le ha ganado 1 de 5... pero en el Mundial 2026 la eliminó en los penaltis tras un 0-0', '¡Te eché del Mundial!', '¡En los penaltis no vale!'),
	F('PRT', EU, 'EL DE CRISTIANO', 'Un único partido: 0-0 en el Mundial 2026, en Miami', '¡Te empaté en el Mundial!', '¡Pero no me ganaste!'),
	G(EU, 'NO LE TIENEN MIEDO', ['ROU', 'RUS', 'HUN', 'HRV', 'BEL', 'IRL', 'TUR'], 'Croacia me ganó en 2026...'),
	G(EU, 'NUNCA LE HAN GANADO', ['NLD', 'SWE', 'NOR', 'SCT', 'NIR', 'FIN', 'SVK', 'SRB', 'MNE', 'SVN', 'GRC', 'ISR'], '¡A Grecia le metí tres en el Mundial!'),
	{kind: 'cta', region: AF, left: 'Quedan África, Asia y Oceanía'},
	F('CMR', AF, 'LOS LEONES', 'Camerún le ha ganado 2 de 4, incluida la eliminación en el Mundial de Italia 90 (2-1 en la prórroga)', '¡Te eché en Italia 90!', '¡Y yo te metí cuatro en 2017!'),
	F('SEN', AF, 'LOS LEONES DE TERANGA', 'Nunca le ha ganado. En el Mundial 2018, Colombia ganó 0-1 y Senegal quedó eliminado por tarjetas', '¡Me eliminaste por tarjetas!', '¡Las reglas son las reglas!'),
	F('NGA', AF, 'LAS SÚPER ÁGUILAS', 'Nigeria nunca le ha ganado: 3 derrotas y 1 empate', '¡Nunca te he ganado!', '¡Ni lo harás!'),
	G(AF, 'EL RESTO DE ÁFRICA', ['CIV', 'GHA', 'COD', 'MAR', 'EGY', 'TUN', 'ZAF', 'DZA', 'LBR'], 'Argelia me ganó 3-0 en 2019'),
	F('JPN', AS, 'LOS SAMURÁIS', 'Japón solo le ha ganado 1 de 6: el 2-1 del Mundial 2018. En 2014, Colombia le metió un 1-4', '¡Te gané en Rusia!', '¡Y yo te metí cuatro en Brasil!'),
	F('KOR', AS, 'LOS GUERREROS', 'Corea del Sur le gana 4 a 1 en 8 partidos', '¡Te gano 4 a 1!', '¡Ni idea de cómo pasó!'),
	G(AS, 'ASIA Y OCEANÍA', ['UZB', 'AUS', 'JOR', 'IRQ', 'QAT', 'SAU', 'CHN', 'ARE', 'KWT', 'BHR', 'NZL'], '¡Uzbekistán fue mi primer rival del Mundial 2026!'),
];
