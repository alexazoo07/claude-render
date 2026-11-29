// Motor de cámara geográfica determinista: cada fotograma depende solo del tiempo.
import * as THREE from 'three';
import type {Cam, CameraSpec, LonLat, Scene} from '../types';

export const R_KM = 6371;
export const FOV = 34; // grados verticales
const D2R = Math.PI / 180;

export const toXYZ = (lon: number, lat: number, r = 1): THREE.Vector3 => {
  const la = lat * D2R, lo = lon * D2R;
  return new THREE.Vector3(r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), -r * Math.cos(la) * Math.sin(lo));
};

export const full = (c: Cam): Required<Cam> => ({pitch: 0, bearing: 0, ...c}) as Required<Cam>;

// ---------- easing ----------
export const ease = {
  linear: (u: number) => u,
  inOut: (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  out: (u: number) => 1 - Math.pow(1 - u, 3),
  in: (u: number) => u * u * u,
  // suave en ambos extremos pero con más recorrido central (para vuelos largos)
  sine: (u: number) => -(Math.cos(Math.PI * u) - 1) / 2,
};
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const angLerp = (a: number, b: number, u: number) => {
  let d = ((b - a + 540) % 360) - 180;
  return a + d * u;
};

export const haversineKm = (a: LonLat, b: LonLat) => {
  const [lo1, la1] = a.map((x) => x * D2R), [lo2, la2] = b.map((x) => x * D2R);
  const h = Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
};

// interpolación sobre círculo máximo
export const slerpLL = (a: LonLat, b: LonLat, u: number): LonLat => {
  const va = toXYZ(a[0], a[1]), vb = toXYZ(b[0], b[1]);
  const om = Math.acos(clamp(va.dot(vb), -1, 1));
  if (om < 1e-6) return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  const s = Math.sin(om);
  const v = va.multiplyScalar(Math.sin((1 - u) * om) / s).add(vb.multiplyScalar(Math.sin(u * om) / s));
  return [Math.atan2(-v.z, v.x) / D2R, Math.asin(clamp(v.y, -1, 1)) / D2R];
};

// vuelo con arco de altitud (estilo van Wijk simplificado): sube si hay mucha distancia
export const flyInterp = (a: Cam, b: Cam, u: number, e: (u: number) => number = ease.inOut): Required<Cam> => {
  const A = full(a), B = full(b);
  const dist = haversineKm([A.lon, A.lat], [B.lon, B.lat]);
  const k = clamp(dist / (Math.max(A.alt, B.alt) * 1.6), 0, 4);
  const ue = e(u);
  const logAlt = lerp(Math.log(A.alt), Math.log(B.alt), ue) + Math.log(1 + k * Math.sin(Math.PI * ue));
  // el centro se desplaza un poco después de empezar a alejarse y llega antes de terminar de acercarse
  const up = k > 0.3 ? e(clamp((u - 0.08) / 0.84)) : ue;
  const [lon, lat] = slerpLL([A.lon, A.lat], [B.lon, B.lat], up);
  return {lon, lat, alt: Math.exp(logAlt), pitch: lerp(A.pitch, B.pitch, ue), bearing: angLerp(A.bearing, B.bearing, ue)};
};

const routePos = (route: LonLat[], u: number): LonLat => {
  if (u >= 1) {
    const a = route[route.length - 2], b = route[route.length - 1];
    return [b[0] + (b[0] - a[0]) * (u - 1) * 20, b[1] + (b[1] - a[1]) * (u - 1) * 20];
  }
  let tot = 0;
  const segs: number[] = [];
  for (let i = 1; i < route.length; i++) {
    const d = haversineKm(route[i - 1], route[i]);
    segs.push(d);
    tot += d;
  }
  let target = clamp(u) * tot;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) return slerpLL(route[i], route[i + 1], segs[i] ? clamp(target / segs[i]) : 0);
    target -= segs[i];
  }
  return route[route.length - 1];
};
// rumbo con anticipación (mira un 6 % de ruta por delante) para que no tiemble
const routePoint = (route: LonLat[], u: number): {p: LonLat; heading: number} => {
  const p = routePos(route, u), q = routePos(route, u + 0.06);
  return {p, heading: Math.atan2((q[0] - p[0]) * Math.cos(p[1] * D2R), q[1] - p[1]) / D2R};
};

// ---------- movimiento de una escena ----------
export const DEFAULT_SPACE: Cam = {lon: 0, lat: 15, alt: 24000, pitch: 0, bearing: 0};

export const evalMove = (spec: CameraSpec, from: Cam, u: number): Required<Cam> => {
  const e = ease[spec.ease ?? 'inOut'];
  const to = full(spec.to);
  const f = full(spec.from ?? from);
  switch (spec.move) {
    case 'hold':
      // nunca estático: acercamiento del 10 % y ligero giro
      return {...to, alt: to.alt * (1 - 0.1 * ease.sine(u)), bearing: to.bearing + 3 * ease.sine(u)};
    case 'slowDrift': {
      const k = to.alt / 111 / 14; // ~7 % del encuadre
      const s = u; // velocidad constante: deriva continua, sin frenadas
      return {...to, lon: to.lon - k + 2 * k * s, lat: to.lat + 0.3 * k * s, alt: to.alt * (1.08 - 0.16 * s), bearing: to.bearing - 3 + 6 * s};
    }
    case 'orbit': {
      const deg = spec.orbitDeg ?? 30;
      const s = spec.ease ? e(u) : u; // órbita a velocidad constante por defecto
      return {...to, pitch: Math.max(to.pitch, 35), bearing: to.bearing - deg / 2 + deg * s, alt: to.alt * (1.08 - 0.16 * s)};
    }
    case 'routeTracking': {
      if (!spec.route || spec.route.length < 2) return to;
      const {p, heading} = routePoint(spec.route, e(u));
      const base = flyInterp(f, {...to, lon: p[0], lat: p[1]}, clamp(u * 4), ease.out);
      return {...to, lon: base.lon, lat: base.lat, alt: base.alt, pitch: base.pitch, bearing: angLerp(f.bearing, heading * 0.35, ease.inOut(clamp(u * 2)))};
    }
    case 'earthApproach': {
      const start = spec.from ?? {...DEFAULT_SPACE, lon: to.lon - 35, lat: to.lat * 0.4 + 10};
      const r = flyInterp(start, {...to, pitch: 0}, u, ease.inOut);
      return {...r, pitch: lerp(0, to.pitch, ease.inOut(clamp((u - 0.45) / 0.55)))};
    }
    case 'globalReveal': {
      const r = flyInterp(f, to, u, ease.inOut);
      return {...r, pitch: lerp(f.pitch, to.pitch, ease.inOut(clamp(u * 1.5)))};
    }
    case 'terrainFlyover':
      return flyInterp({...f, pitch: Math.max(f.pitch, 50)}, {...to, pitch: Math.max(to.pitch, 55)}, u, ease.sine);
    case 'perspectiveShift':
    case 'focusZoom':
    case 'comparativePullback':
    case 'flyTo':
    default:
      return flyInterp(f, to, u, e);
  }
};

// ---------- pista de cámara de todo el documental ----------
// 1) cada movimiento arranca EXACTAMENTE donde está la cámara (sin saltos entre escenas);
// 2) entre movimientos la cámara nunca se congela (empuje + giro lentos);
// 3) toda la pista se muestrea y se suaviza con un filtro gaussiano de fase cero, de modo que
//    posición y velocidad son continuas en todo el vídeo (determinista: solo depende del storyboard).
type Seg = {t0: number; t1: number; spec: CameraSpec; from: Cam; start: Required<Cam>; blend: number};
type Vec = [number, number, number, number, number]; // lon, lat, logAlt, pitch, bearing

const camDist = (a: Required<Cam>, b: Required<Cam>) => {
  const km = haversineKm([a.lon, a.lat], [b.lon, b.lat]);
  return km / Math.max(a.alt, b.alt) + Math.abs(Math.log(a.alt / b.alt)) + Math.abs(a.pitch - b.pitch) / 40 + Math.abs(((b.bearing - a.bearing + 540) % 360) - 180) / 60;
};
const smooth01 = (x: number) => { const u = clamp(x); return u * u * u * (u * (u * 6 - 15) + 10); };

const drift = (end: Required<Cam>, h: number): Required<Cam> => {
  const k = Math.min(h, 14);
  // deriva viva: empuje ~2,2 %/s, giro 0,6°/s y desplazamiento lateral ~1,2 % del encuadre por segundo
  return {...end, alt: end.alt * Math.exp(-0.032 * k), bearing: end.bearing + 0.8 * k, lon: end.lon + (end.alt / 111) * 0.011 * k / Math.max(0.3, Math.cos((end.lat * Math.PI) / 180))};
};

export const buildTrack = (scenes: Scene[], fps = 60) => {
  const segs: Seg[] = [];
  const rawAt = (t: number): Required<Cam> => {
    if (!segs.length) return full(DEFAULT_SPACE);
    let i = -1;
    for (let k = 0; k < segs.length; k++) if (segs[k].t0 <= t) i = k;
    if (i < 0) return segs[0].start;
    const g = segs[i];
    const u = clamp((t - g.t0) / Math.max(0.001, g.t1 - g.t0));
    if (t > g.t1) return drift(evalMove(g.spec, g.from, 1), t - g.t1);
    let c = evalMove(g.spec, g.from, u);
    // fusión con el estado real de la cámara al empezar el movimiento
    const w = 1 - smooth01((t - g.t0) / g.blend);
    if (w > 0) {
      const c0 = evalMove(g.spec, g.from, 0);
      const d = (x: number, y: number) => x - y;
      const db = ((g.start.bearing - c0.bearing + 540) % 360) - 180;
      c = {
        lon: c.lon + d(g.start.lon, c0.lon) * w,
        lat: c.lat + d(g.start.lat, c0.lat) * w,
        alt: c.alt * Math.exp(Math.log(g.start.alt / c0.alt) * w),
        pitch: c.pitch + d(g.start.pitch, c0.pitch) * w,
        bearing: c.bearing + db * w,
      };
    }
    return c;
  };
  let last: Cam = DEFAULT_SPACE;
  for (const s of scenes) {
    if (!s.camera) continue;
    const t0 = s.camera.t0 ?? s.start, t1 = Math.max(s.camera.t1 ?? s.end, t0 + 0.6);
    const start = segs.length ? rawAt(t0) : full(s.camera.from ?? (s.camera.move === 'earthApproach' ? {...DEFAULT_SPACE, lon: s.camera.to.lon - 35, lat: s.camera.to.lat * 0.4 + 10} : s.camera.to));
    // los movimientos "de trayecto" salen del estado real; los "de estancia" se funden con él
    const travel = ['flyTo', 'focusZoom', 'comparativePullback', 'globalReveal', 'perspectiveShift', 'earthApproach'].includes(s.camera.move);
    const from: Cam = travel && segs.length ? start : s.camera.from ?? last;
    const seg: Seg = {t0, t1, spec: s.camera, from, start, blend: 0};
    const gap = camDist(start, evalMove(seg.spec, seg.from, 0));
    seg.blend = Math.min(t1 - t0, gap < 0.02 ? 0.01 : clamp(0.8 + gap * 0.8, 0.8, 2.2));
    segs.push(seg);
    last = evalMove(seg.spec, seg.from, 1);
  }
  // muestreo + suavizado gaussiano de fase cero (sigma 0,16 s)
  const tEnd = Math.max(1, ...scenes.map((s) => s.end)) + 1;
  const N = Math.ceil(tEnd * fps) + 1;
  const raw: Vec[] = new Array(N);
  let prevB = 0;
  for (let i = 0; i < N; i++) {
    const c = rawAt(i / fps);
    let b = c.bearing;
    if (i) b = prevB + (((b - prevB + 540) % 360) - 180); // desenrolla el rumbo
    prevB = b;
    raw[i] = [c.lon, c.lat, Math.log(c.alt), c.pitch, b];
  }
  const sig = 0.16 * fps, R = Math.ceil(sig * 3);
  const ker = Array.from({length: 2 * R + 1}, (_, k) => Math.exp(-((k - R) ** 2) / (2 * sig * sig)));
  const sm: Vec[] = new Array(N);
  for (let i = 0; i < N; i++) {
    const acc: Vec = [0, 0, 0, 0, 0];
    let ws = 0;
    for (let k = -R; k <= R; k++) {
      const j = Math.min(N - 1, Math.max(0, i + k)), w = ker[k + R];
      for (let q = 0; q < 5; q++) acc[q] += raw[j][q] * w;
      ws += w;
    }
    sm[i] = acc.map((x) => x / ws) as Vec;
  }
  const at = (t: number): Required<Cam> => {
    const x = clamp(t * fps, 0, N - 1), i = Math.floor(x), f = x - i, j = Math.min(N - 1, i + 1);
    const v = sm[i].map((a, q) => a + (sm[j][q] - a) * f);
    return {lon: v[0], lat: v[1], alt: Math.exp(v[2]), pitch: v[3], bearing: v[4]};
  };
  // velocidad aparente (fracción de pantalla por segundo) -> desenfoque de movimiento
  const speed = (t: number) => {
    const a = at(t - 0.5 / fps), b = at(t + 0.5 / fps);
    const pos = haversineKm([a.lon, a.lat], [b.lon, b.lat]) / (2 * b.alt * Math.tan(((FOV / 2) * Math.PI) / 180));
    return (pos + Math.abs(Math.log(b.alt / a.alt)) * 0.5 + Math.abs(b.bearing - a.bearing) / 90 + Math.abs(b.pitch - a.pitch) / 90) * fps;
  };
  return Object.assign(at, {speed});
};

// ---------- geometría de la cámara ----------
export const cameraPose = (c: Cam) => {
  const C = full(c);
  const P = toXYZ(C.lon, C.lat);
  const la = C.lat * D2R, lo = C.lon * D2R;
  const N = new THREE.Vector3(-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)).normalize();
  const E = new THREE.Vector3(-Math.sin(lo), 0, -Math.cos(lo)).normalize();
  const b = C.bearing * D2R, p = C.pitch * D2R;
  const F = N.clone().multiplyScalar(Math.cos(b)).add(E.clone().multiplyScalar(Math.sin(b)));
  const d = C.alt / R_KM;
  const pos = P.clone().add(P.clone().multiplyScalar(d * Math.cos(p))).add(F.clone().multiplyScalar(-d * Math.sin(p)));
  const up = F.clone().multiplyScalar(Math.cos(p)).add(P.clone().multiplyScalar(Math.sin(p))).normalize();
  return {pos, target: P, up, d};
};

export const applyCamera = (cam: THREE.PerspectiveCamera, c: Cam, aspect: number) => {
  const {pos, target, up, d} = cameraPose(c);
  cam.position.copy(pos);
  cam.up.copy(up);
  cam.lookAt(target);
  cam.fov = FOV;
  cam.aspect = aspect;
  cam.near = Math.max(0.0005, d * 0.05);
  cam.far = d + 200;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
};

const scratch = new THREE.PerspectiveCamera();
export const projector = (c: Cam, w: number, h: number) => {
  applyCamera(scratch, c, w / h);
  const camPos = scratch.position.clone();
  return (lon: number, lat: number) => {
    const v = toXYZ(lon, lat);
    // oculto si está en la cara opuesta del globo
    const toCam = camPos.clone().sub(v);
    const visible = v.dot(toCam) > 0;
    const s = v.clone().project(scratch);
    return {x: (s.x * 0.5 + 0.5) * w, y: (-s.y * 0.5 + 0.5) * h, visible: visible && s.z < 1};
  };
};

// px de pantalla por km en el punto objetivo (sin inclinación)
export const pxPerKm = (c: Cam, h: number) => {
  const d = full(c).alt;
  return h / (2 * d * Math.tan((FOV / 2) * D2R));
};

// encuadre automático: altitud para que un bbox quepa en pantalla
export const fitAlt = (bbox: [number, number, number, number], aspect = 16 / 9, margin = 1.25) => {
  const [W, S, E, N] = bbox;
  const midLat = (S + N) / 2;
  const wKm = Math.abs(E - W) * 111.32 * Math.cos(midLat * D2R);
  const hKm = Math.abs(N - S) * 110.57;
  const need = Math.max(hKm, wKm / aspect) * margin;
  return Math.min(26000, Math.max(8, need / (2 * Math.tan((FOV / 2) * D2R))));
};
