// Vídeo 39 · «¿Qué pasaría si Colombia hubiese ganado el Mundial?» — estilo de las primeras miniaturas (mapa de banderas con caras, país gigante, texto arriba/abajo)
import React from 'react';
import {Trophy} from '../common';
import {Txt, Spark, CountryFace, WorldFlags, Base, Top, Bottom, VSb, CAM} from '../v18/Thumbs18';

const COLC = {x: 1240, y: 980, z: 0.9};
// 1 · ¿Y SI COLOMBIA GANABA EL MUNDIAL?
export const TC18a: React.FC = () => (
	<Base>
		<WorldFlags cam={COLC} />
		<CountryFace k="COL" flag="co" x={700} y={560} w={560} mood="angry" rot={-3} />
		<div style={{position: 'absolute', left: 1120, top: 230, transform: 'rotate(10deg)'}}><Trophy size={430} /></div>
		<Spark x={1130} y={280} s={70} /><Spark x={1560} y={640} s={52} /><Spark x={420} y={330} s={56} />
		<Top size={140}>¿Y SI COLOMBIA GANABA</Top>
		<Bottom size={170}>EL MUNDIAL?</Bottom>
	</Base>
);
// 2 · el penalti contra Suiza
export const TC18b: React.FC = () => (
	<Base>
		<WorldFlags cam={{x: 1700, y: 850, z: 0.8}} />
		<CountryFace k="COL" flag="co" x={500} y={580} w={540} mood="angry" rot={-4} />
		<CountryFace k="CHE" flag="ch" x={1430} y={580} w={600} mood="scared" rot={4} />
		<VSb />
		<Top size={130}>¿Y SI ESE PENALTI</Top>
		<Bottom size={160}>HUBIERA ENTRADO?</Bottom>
	</Base>
);
// 3 · la revancha con Argentina
export const TC18c: React.FC = () => (
	<Base>
		<WorldFlags cam={COLC} />
		<CountryFace k="COL" flag="co" x={520} y={580} w={560} mood="angry" rot={-4} />
		<CountryFace k="ARG" flag="ar" x={1420} y={560} w={330} mood="scared" rot={4} />
		<VSb />
		<Top size={150}>LA REVANCHA</Top>
		<Bottom size={140}>¿COLOMBIA O ARGENTINA?</Bottom>
	</Base>
);
// 4 · campeona
export const TC18d: React.FC = () => (
	<Base>
		<WorldFlags cam={CAM} />
		<CountryFace k="COL" flag="co" x={960} y={570} w={620} mood="cool" rot={-2} />
		<div style={{position: 'absolute', left: 1330, top: 290, transform: 'rotate(12deg)'}}><Trophy size={340} /></div>
		<Spark x={560} y={330} s={64} /><Spark x={1380} y={300} s={52} />
		<Top size={140}>¿COLOMBIA CAMPEONA</Top>
		<Bottom size={170} color="#FFD23F">DEL MUNDO?</Bottom>
	</Base>
);
// 5 · la final soñada
export const TC18e: React.FC = () => (
	<Base>
		<WorldFlags cam={{x: 1500, y: 860, z: 0.8}} />
		<CountryFace k="COL" flag="co" x={500} y={590} w={540} mood="angry" rot={-4} />
		<CountryFace k="ESP" flag="es" x={1430} y={590} w={660} mood="angry" rot={4} />
		<VSb />
		<Top size={140}>LA FINAL SOÑADA</Top>
		<Bottom size={150}>COLOMBIA VS ESPAÑA</Bottom>
	</Base>
);

// ===== solo Colombia centrada + «¿Y SI COLOMBIA GANABA / EL MUNDIAL?» (con y sin brillo suave)
import type {FaceMood} from '../v12/Atlas';
const Solo: React.FC<{glow?: boolean; mood: FaceMood; bot?: string}> = ({glow, mood, bot = '#FFD23F'}) => (
	<Base>
		<WorldFlags cam={{x: 1560, y: 860, z: 0.85}} />
		<div style={{position: 'absolute', inset: 0, filter: glow ? 'drop-shadow(0 0 18px rgba(255,236,150,0.85)) drop-shadow(0 0 46px rgba(255,214,80,0.55))' : undefined}}>
			<CountryFace k="COL" flag="co" x={960} y={555} w={600} mood={mood} rot={-2} />
		</div>
		<Top size={130}>¿Y SI COLOMBIA GANABA</Top>
		<Bottom size={175} color={bot}>EL MUNDIAL?</Bottom>
	</Base>
);
export const TC18f: React.FC = () => <Solo glow mood="angry" />;
export const TC18g: React.FC = () => <Solo mood="angry" />;
export const TC18h: React.FC = () => <Solo glow mood="cool" />;
export const TC18i: React.FC = () => <Solo mood="cool" />;
export const TC18j: React.FC = () => <Solo glow mood="angry" bot="#F0141F" />;
export const TC18k: React.FC = () => <Solo mood="angry" bot="#F0141F" />;
