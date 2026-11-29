// Esquema del storyboard.json — fuente única de la composición.
// Todos los tiempos en SEGUNDOS absolutos de la narración (independiente de 30/60 fps).

export type LonLat = [number, number];

export type Cam = {
  lon: number;
  lat: number;
  alt: number; // km sobre la superficie (20000 = globo entero, 3000 = país grande, 400 = región, 60 = ciudad)
  pitch?: number; // inclinación en grados (0 = cenital, 60 = muy inclinada)
  bearing?: number; // rotación en grados (0 = norte arriba)
};

export type CameraMove =
  | 'earthApproach' // del espacio a la región
  | 'globalReveal' // de la región al contexto mundial
  | 'flyTo' // país a país (arco de altitud)
  | 'orbit' // rotación suave alrededor del objetivo con inclinación
  | 'terrainFlyover' // desplazamiento bajo e inclinado sobre relieve
  | 'focusZoom' // acercamiento progresivo a un punto
  | 'comparativePullback' // alejamiento para incluir un segundo país
  | 'routeTracking' // la cámara sigue una ruta
  | 'slowDrift' // deriva lenta casi imperceptible
  | 'perspectiveShift' // de cenital a inclinada (o al revés)
  | 'hold';

export type CameraSpec = {
  move: CameraMove;
  to: Cam; // encuadre final
  from?: Cam; // si falta, continúa desde donde terminó la escena anterior
  route?: LonLat[]; // para routeTracking
  t0?: number; // inicio del movimiento (por defecto inicio de escena)
  t1?: number; // fin del movimiento (por defecto fin de escena)
  ease?: 'inOut' | 'out' | 'in' | 'linear';
  orbitDeg?: number; // grados de giro en orbit
};

type LayerBase = {
  id?: string;
  t: number; // aparición (segundo exacto de la mención)
  dur?: number; // duración de la animación de entrada
  out?: number; // desaparición (por defecto fin de escena)
};

export type Layer = LayerBase &
  (
    | {kind: 'border'; iso3: string; admin1?: string; color?: string; width?: number; glow?: number; pulse?: boolean; draw?: boolean}
    // silueta que viaja por la esfera a su TAMAÑO REAL (rotación sobre el globo, sin deformar)
    | {kind: 'moveShape'; iso3: string; admin1?: string; keys: {t: number; at: LonLat; rot?: number}[]; color?: string; opacity?: number; flag?: boolean | string; label?: string}
    // icono (Lucide, public/icons/<name>.svg) en una insignia apoyada en el mapa
    | {kind: 'icon'; name: string; lon: number; lat: number; color?: string; size?: number; label?: string}
    | {kind: 'fill'; iso3: string; admin1?: string; color?: string; opacity?: number; mode?: 'fade' | 'sweep'}
    | {kind: 'flag'; iso3: string; flag?: string; mode?: 'inside' | 'floating'; slab?: boolean; lon?: number; lat?: number}
    | {kind: 'route'; coords: LonLat[]; color?: string; width?: number; dashed?: boolean; arrow?: boolean; icon?: 'ship' | 'plane' | 'people' | 'dot'; curve?: number; label?: string}
    | {kind: 'coast'; coords: LonLat[]; color?: string; width?: number; glow?: number}
    | {kind: 'river'; name: string; color?: string; width?: number}
    | {kind: 'region'; name?: string; polygon?: LonLat[]; eez?: string; color?: string; opacity?: number; outline?: boolean}
    | {kind: 'marker'; lon: number; lat: number; label?: string; style?: 'dot' | 'pulse' | 'pin'; color?: string}
    | {kind: 'label'; lon: number; lat: number; text: string; size?: number; onMap?: boolean; rotate?: number; color?: string; sub?: string}
    | {kind: 'frame'; bbox: [number, number, number, number]; color?: string}
    | {kind: 'photo'; src: string; lon: number; lat: number; w?: number; side?: 'left' | 'right'; caption?: string; credit?: string}
    | {kind: 'stat'; value: number; year?: boolean; prefix?: string; suffix?: string; label?: string; pos?: 'tl' | 'tr' | 'bl' | 'br' | 'center'; decimals?: number; color?: string}
    | {kind: 'bars'; items: {label: string; value: number; color?: string; flag?: string}[]; unit?: string; title?: string; pos?: 'left' | 'right' | 'center'}
    | {kind: 'heat'; points: [number, number, number][]; color?: string; radius?: number}
    | {kind: 'distance'; a: LonLat; b: LonLat; text?: string; color?: string}
    | {kind: 'compare'; iso3: string[]; mode?: 'side' | 'overlay'; title?: string}
    | {kind: 'timeline'; items: {year: string; text: string}[]; active?: number}
    | {kind: 'chapter'; title: string; kicker?: string}
    // ficha de datos en pantalla (título + líneas que entran escalonadas)
    | {kind: 'card'; title: string; lines?: string[]; lineTimes?: number[]; icon?: string; pos?: 'tl' | 'tr' | 'bl' | 'br' | 'left' | 'right'; accent?: string; lineGap?: number}
    // sello/titular contundente en pantalla
    | {kind: 'stamp'; text: string; color?: string; rotate?: number; size?: number; pos?: 'center' | 'top' | 'bottom'}
    // mapa plano a pantalla completa: equirectangular (k=0) <-> Mercator (k=1), con resaltados y círculos de Tissot
    | {kind: 'mercator'; morph?: {t: number; k: number}[]; highlights?: {iso3: string; t: number; color?: string; label?: string; out?: number}[]; tissot?: {t: number; out?: number}; marks?: {text: string; lon: number; lat: number; t: number; out?: number}[]; ship?: {t: number; dur?: number; from: LonLat; to: LonLat}; centerLon?: number; view?: {t: number; lon: number; lat: number; zoom: number}[]}
    | {kind: 'source'; text: string}
  );

export type Media = {
  src: string; // ruta en public/ (assets/clips/xxx.mp4 o assets/photos/xxx.jpg)
  type: 'video' | 'photo';
  trimStart?: number; // segundos dentro del clip
  kenBurns?: {from?: number; to?: number; x?: number; y?: number};
  caption?: string; // localización real (nunca insinuar otra)
  framed?: boolean; // tarjeta con marco sobre el mapa en vez de pantalla completa
  assetId?: string; // id en assets_manifest.json
};

export type Transition = {
  type:
    | 'cut'
    | 'dissolve'
    | 'zoomThrough'
    | 'whip'
    | 'clouds'
    | 'mask'
    | 'blur'
    | 'timeWarp'
    | 'continuous'; // el mapa continúa sin corte (movimiento de cámara)
  dur?: number; // 0.25 – 0.8 s habitualmente
};

export type Sfx = {t: number; name: string; gain?: number};

export type Scene = {
  id: string;
  start: number;
  end: number;
  text: string;
  concept: string;
  type: 'map' | 'footage' | 'photo' | 'stat' | 'compare' | 'timeline' | 'chapter';
  location?: {name: string; lon: number; lat: number};
  camera?: CameraSpec;
  layers?: Layer[];
  media?: Media;
  mediaQueries?: string[]; // búsquedas para AssetDiscoveryEngine
  sfx?: Sfx[];
  transitionIn?: Transition;
  transitionOut?: Transition;
  sources?: string[];
  confidence?: {factual: number; visual: number; notes?: string};
  overlayBBox?: [number, number, number, number]; // zona del lienzo de capas (auto)
  patch?: string; // id de textura de alta resolución
};

export type Storyboard = {
  meta: {
    title: string;
    fps: 60 | 30;
    width: number;
    height: number;
    duration: number;
    narration: string; // ruta en public/
    mix?: string; // mezcla final (voz intacta + efectos + música) generada por tools/07_mix.py
    music?: {src: string; gain?: number}[];
    burnSubtitles?: boolean;
    subtitles?: string;
    language?: string;
  };
  patches?: {id: string; bbox: [number, number, number, number]; px?: number}[];
  scenes: Scene[];
};
