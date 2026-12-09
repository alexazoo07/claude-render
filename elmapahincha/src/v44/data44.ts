import opp from './opp.json';
import sc from './script44.json';

// From the RIVAL's point of view vs Argentina. SIN = never beat Argentina, RES = has beaten it but loses more, MIE = level, PAN = beats Argentina more
export type Cat = 'PAN' | 'MIE' | 'RES' | 'SIN';
// ow = rival wins (Argentina losses), ol = rival losses (Argentina wins)
export type Opp = {n: string; flag: string; p: number; ow: number; d: number; ol: number; gf: number; ga: number; first: string; last: [number, number, string, string]; cat: Cat};
export const OPP = opp as unknown as Record<string, Opp>;

export const CAT_COL: Record<Cat, string> = {PAN: '#E8394A', MIE: '#FF9B21', RES: '#9B5DE5', SIN: '#3DB86B'};
export const CAT_DARK: Record<Cat, string> = {PAN: '#A61E2D', MIE: '#C46A00', RES: '#6232A8', SIN: '#1F7E43'};
export const CAT_NAME: Record<Cat, string> = {PAN: 'BESTIA NEGRA', MIE: 'IGUALADOS', RES: 'ALGUNA VEZ', SIN: 'NUNCA LE GANÓ'};
export const CAT_STAMP: Record<Cat, string> = {PAN: '¡BESTIA NEGRA!', MIE: '¡IGUALADOS!', RES: '¡ALGUNA VEZ!', SIN: '¡NUNCA LE GANÓ!'};
export const CAT_RULE: Record<Cat, string> = {
	SIN: 'Nunca le ha ganado a Argentina',
	RES: 'Le ha ganado, pero pierde más',
	MIE: 'Mismas victorias que derrotas',
	PAN: 'Le gana más veces a Argentina',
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

Object.assign(NAME, {ESP: 'España', NIC: 'Nicaragua', ETH: 'Etiopía', SUR: 'Surinam', LBN: 'Líbano', FJI: 'Fiyi', MTQ: 'Martinica', YEM: 'Yemen', LBR: 'Liberia', DMA: 'Dominica', KNA: 'San Cristóbal y Nieves', COD: 'RD del Congo', AGO: 'Angola', GLP: 'Guadalupe', BLZ: 'Belice', PRK: 'Corea del Norte', GMB: 'Gambia', GUY: 'Guyana', DOM: 'República Dominicana', TTO: 'Trinidad y Tobago', GTM: 'Guatemala', HND: 'Honduras', JAM: 'Jamaica', CUB: 'Cuba', VCT: 'San Vicente', CUW: 'Curazao', BMU: 'Bermudas', SWE: 'Suecia', ROU: 'Rumanía', BLR: 'Bielorrusia', SVN: 'Eslovenia', LUX: 'Luxemburgo', ISR: 'Israel', HRV: 'Croacia', DNK: 'Dinamarca', SRB: 'Serbia', CZE: 'Chequia', IRL: 'Irlanda', ISL: 'Islandia', QAT: 'Catar', UZB: 'Uzbekistán', JOR: 'Jordania', KWT: 'Kuwait', IRQ: 'Irak', TUN: 'Túnez', LBY: 'Libia', GHA: 'Ghana', CMR: 'Camerún', SEN: 'Senegal', CIV: 'Costa de Marfil', DZA: 'Argelia', EGY: 'Egipto', NGA: 'Nigeria', ZAF: 'Sudáfrica'});
Object.assign(NAME, {NOR: 'Noruega', BIH: 'Bosnia', NIR: 'Irlanda del Norte', ALB: 'Albania', EST: 'Estonia', LTU: 'Lituania', IND: 'India', HKG: 'Hong Kong', SGP: 'Singapur', ARE: 'Emiratos Árabes', IDN: 'Indonesia', PRI: 'Puerto Rico', MRT: 'Mauritania', ZMB: 'Zambia', CPV: 'Cabo Verde', BFA: 'Burkina Faso', BEN: 'Benín', MAR: 'Marruecos', AUT: 'Austria', GRC: 'Grecia', WLS: 'Gales', IRN: 'Irán', SAU: 'Arabia Saudí', SCT: 'Escocia', HUN: 'Hungría', BGR: 'Bulgaria', BEL: 'Bélgica', POL: 'Polonia', RUS: 'Rusia', PRT: 'Portugal', NLD: 'Países Bajos', ITA: 'Italia', CHN: 'China', AUS: 'Australia', JPN: 'Japón', KOR: 'Corea del Sur', SLV: 'El Salvador', PAN: 'Panamá', HTI: 'Haití', CAN: 'Canadá', CRI: 'Costa Rica', USA: 'Estados Unidos', MEX: 'México'});

// ------------------------------------------------------------ script
export type Line = {who: 'opp' | 'hero'; text: string};
export type Focus = {kind: 'focus'; id: string; k: string; region: string; tab: string; dato: string; lines: Line[]};
export type Group = {kind: 'group'; id: string; region: string; title: string; keys: string[]; say: string};
export type Cta = {kind: 'cta'; id: string; region: string; left: string};
export type Entry = Focus | Group | Cta;
export const SCRIPT = sc.script as unknown as Entry[];
export const TEASE = sc.tease as {k: string; tag: string; p: string}[];
export const FIN_SAY = sc.finSay as string;
