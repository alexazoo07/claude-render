// Globo 3D determinista (Three.js en Remotion): textura satelital + relieve, parches de alta
// resolución, lienzo de capas animadas, atmósfera, estrellas e iluminación direccional.
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import type {Cam} from '../types';
import {applyCamera, full} from './camera';

// ---------------- texturas con caché + delayRender ----------------
const texCache: Record<string, THREE.Texture> = {};
// las texturas de parches ocupan ~90 MB cada una en memoria (software GL): se conservan solo las más recientes
const texUse: string[] = [];
const touchTex = (src: string) => {
  const i = texUse.indexOf(src);
  if (i >= 0) texUse.splice(i, 1);
  texUse.push(src);
  while (texUse.length > 4) {
    const old = texUse.shift()!;
    if (old.startsWith('tex/')) continue;
    texCache[old]?.dispose();
    delete texCache[old];
    delete texPending[old];
  }
};
const texPending: Record<string, Promise<THREE.Texture>> = {};
const loader = new THREE.TextureLoader();
export const loadTex = (src: string) => {
  if (texCache[src]) return Promise.resolve(texCache[src]);
  if (!texPending[src])
    texPending[src] = new Promise((res, rej) =>
      loader.load(
        staticFile(src),
        (t) => {
          t.colorSpace = THREE.NoColorSpace;
          t.anisotropy = 8;
          t.generateMipmaps = true;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.magFilter = THREE.LinearFilter;
          texCache[src] = t;
          res(t);
        },
        undefined,
        () => {
          // textura ausente (p. ej. parche aún no generado): se registra y se usa el globo base
          console.warn('textura no encontrada: ' + src);
          texCache[src] = EMPTY;
          res(EMPTY);
        },
      ),
    );
  return texPending[src];
};
export const useTex = (src: string | null) => {
  const [, set] = useState(0);
  const ready = !src || !!texCache[src];
  useEffect(() => {
    if (ready || !src) return;
    const h = delayRender('tex ' + src, {timeoutInMilliseconds: 180000});
    loadTex(src).then(() => {
      set((x) => x + 1);
      continueRender(h);
    });
  }, [src, ready]);
  if (src && texCache[src]) touchTex(src);
  return src ? texCache[src] ?? null : null;
};

const EMPTY = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
EMPTY.needsUpdate = true;

const VERT = /* glsl */ `
varying vec3 vPos; varying vec3 vWorld;
void main(){ vPos = normalize(position); vec4 w = modelMatrix*vec4(position,1.0); vWorld = w.xyz;
  gl_Position = projectionMatrix*viewMatrix*w; }`;

const FRAG = /* glsl */ `
precision highp float;
#define PI 3.141592653589793
uniform sampler2D base; uniform sampler2D patchA; uniform sampler2D patchB;
uniform vec4 boxA; uniform vec4 boxB; uniform float opA; uniform float opB;
uniform sampler2D ovA; uniform sampler2D ovB; uniform vec4 oboxA; uniform vec4 oboxB; uniform float oalA; uniform float oalB;
uniform vec3 sunDir; uniform vec3 camPos; uniform float globe; uniform float exposure; uniform float sat;
varying vec3 vPos; varying vec3 vWorld;
vec4 sampleBox(sampler2D t, vec4 box, float lonD, float latD, vec2 dx, vec2 dy, out float inside){
  vec2 uv = vec2((lonD-box.x)/(box.z-box.x), (latD-box.y)/(box.w-box.y));
  vec2 e = min(uv, 1.0-uv);
  inside = (uv.x>=0.0&&uv.x<=1.0&&uv.y>=0.0&&uv.y<=1.0) ? 1.0 : 0.0;
  inside *= smoothstep(0.0, 0.035, min(e.x, e.y));
  vec2 sc = vec2(360.0/(box.z-box.x)/(2.0*PI), 180.0/(box.w-box.y)/PI);
  return textureGrad(t, clamp(uv,0.0,1.0), dx*sc, dy*sc);
}
void main(){
  vec3 n = normalize(vPos);
  float lat = asin(clamp(n.y,-1.0,1.0)); float lon = atan(-n.z, n.x);
  vec2 uvA = vec2(lon/(2.0*PI)+0.5, lat/PI+0.5);
  vec2 uvB = vec2(fract(uvA.x+0.5)-0.5, uvA.y);
  vec2 dxA = dFdx(uvA), dyA = dFdy(uvA), dxB = dFdx(uvB), dyB = dFdy(uvB);
  bool useB = abs(dxA.x)+abs(dyA.x) > abs(dxB.x)+abs(dyB.x)+1e-6;
  vec2 dx = useB ? dxB : dxA; vec2 dy = useB ? dyB : dyA;
  vec3 col = textureGrad(base, uvA, dx, dy).rgb;
  float lonD = lon*180.0/PI, latD = lat*180.0/PI;
  vec2 dxl = dx*vec2(2.0*PI, PI), dyl = dy*vec2(2.0*PI, PI);
  float ins;
  if(opA>0.0){ vec3 c = sampleBox(patchA, boxA, lonD, latD, dxl, dyl, ins).rgb; col = mix(col, c, ins*opA); }
  if(opB>0.0){ vec3 c = sampleBox(patchB, boxB, lonD, latD, dxl, dyl, ins).rgb; col = mix(col, c, ins*opB); }
  // grading: saturación y exposición
  float g = dot(col, vec3(0.299,0.587,0.114)); col = mix(vec3(g), col, sat) * exposure;
  // iluminación direccional (solo perceptible a escala de globo)
  vec3 N = normalize(vWorld);
  float lam = dot(N, sunDir);
  float shade = mix(1.0, mix(0.28, 1.12, smoothstep(-0.35, 0.65, lam)), globe);
  col *= shade;
  // capas animadas (encima del sombreado, para que los colores no se apaguen)
  if(oalA>0.0){ vec4 o = sampleBox(ovA, oboxA, lonD, latD, dxl, dyl, ins); col = mix(col, o.rgb, o.a*ins*oalA); }
  if(oalB>0.0){ vec4 o = sampleBox(ovB, oboxB, lonD, latD, dxl, dyl, ins); col = mix(col, o.rgb, o.a*ins*oalB); }
  // borde atmosférico
  vec3 V = normalize(camPos - vWorld);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  col += vec3(0.30,0.62,1.0) * fres * 0.85 * globe;
  gl_FragColor = vec4(col, 1.0);
}`;

const ATMO_FRAG = /* glsl */ `
uniform vec3 camPos; uniform float globe; varying vec3 vWorld;
void main(){ vec3 N = normalize(vWorld); vec3 V = normalize(camPos - vWorld);
  float k = pow(clamp(0.62 + dot(N, V), 0.0, 1.0), 4.0);
  gl_FragColor = vec4(vec3(0.28,0.6,1.0)*k*1.25*globe, 1.0); }`;
const ATMO_VERT = /* glsl */ `varying vec3 vWorld; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;

export type PatchSlot = {src: string; bbox: [number, number, number, number]; opacity: number} | null;
export type OverlaySlot = {tex: THREE.Texture; bbox: [number, number, number, number]; alpha: number} | null;

const CameraRig: React.FC<{cam: Cam}> = ({cam}) => {
  const {camera, size} = useThree();
  applyCamera(camera as THREE.PerspectiveCamera, cam, size.width / size.height);
  return null;
};

// Dibuja de forma síncrona tras cada commit de React: garantiza que el fotograma capturado
// contiene las texturas/uniformes de ESTE instante (render determinista, sin bucles propios).
const SyncRender: React.FC<{tick: string}> = ({tick}) => {
  const get = useThree((s) => s.get);
  // solo cuando cambian las texturas cargadas (el render normal de cada fotograma ya lo hace @remotion/three)
  useLayoutEffect(() => {
    const s = get();
    s.gl.render(s.scene, s.camera);
  }, [tick]);
  return <group userData={{tick}} />;
};

const Stars: React.FC<{opacity: number}> = ({opacity}) => {
  const geo = useMemo(() => {
    let s = 1234567;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const n = 2600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = 80;
      const q = Math.sqrt(1 - u * u);
      pos.set([r * q * Math.cos(th), r * u, r * q * Math.sin(th)], i * 3);
      const b = 0.35 + 0.65 * Math.pow(rnd(), 3);
      col.set([b * 0.9, b * 0.95, b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  if (opacity <= 0.01) return null;
  return (
    <points geometry={geo}>
      <pointsMaterial size={1.6} sizeAttenuation={false} vertexColors transparent opacity={opacity} depthWrite={false} />
    </points>
  );
};

export const EarthView: React.FC<{
  cam: Cam;
  patchA: PatchSlot;
  patchB: PatchSlot;
  ovA: OverlaySlot;
  ovB: OverlaySlot;
  baseSrc?: string;
}> = ({cam, patchA, patchB, ovA, ovB, baseSrc = 'tex/earth_8k.jpg'}) => {
  const {width, height} = useVideoConfig();
  const base = useTex(baseSrc);
  const pA = useTex(patchA?.src ?? null);
  const pB = useTex(patchB?.src ?? null);
  const C = full(cam);
  const globe = Math.min(1, Math.max(0, (C.alt - 1800) / 5000));
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: {
          base: {value: EMPTY}, patchA: {value: EMPTY}, patchB: {value: EMPTY},
          boxA: {value: new THREE.Vector4()}, boxB: {value: new THREE.Vector4()}, opA: {value: 0}, opB: {value: 0},
          ovA: {value: EMPTY}, ovB: {value: EMPTY}, oboxA: {value: new THREE.Vector4()}, oboxB: {value: new THREE.Vector4()},
          oalA: {value: 0}, oalB: {value: 0},
          sunDir: {value: new THREE.Vector3()}, camPos: {value: new THREE.Vector3()}, globe: {value: 1},
          exposure: {value: 1.04}, sat: {value: 1.08},
        },
      }),
    [],
  );
  const atmo = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: ATMO_VERT,
        fragmentShader: ATMO_FRAG,
        uniforms: {camPos: {value: new THREE.Vector3()}, globe: {value: 1}},
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  const sphere = useMemo(() => new THREE.SphereGeometry(1, 384, 192), []);
  const atmoGeo = useMemo(() => new THREE.SphereGeometry(1.035, 256, 128), []);

  // uniformes: se recalculan en cada fotograma a partir del tiempo (determinista)
  const u = mat.uniforms;
  u.base.value = base ?? EMPTY;
  u.patchA.value = pA ?? EMPTY;
  u.patchB.value = pB ?? EMPTY;
  u.opA.value = pA && pA !== EMPTY && patchA ? patchA.opacity : 0;
  u.opB.value = pB && pB !== EMPTY && patchB ? patchB.opacity : 0;
  if (patchA) u.boxA.value.set(...patchA.bbox);
  if (patchB) u.boxB.value.set(...patchB.bbox);
  u.ovA.value = ovA?.tex ?? EMPTY;
  u.ovB.value = ovB?.tex ?? EMPTY;
  u.oalA.value = ovA ? ovA.alpha : 0;
  u.oalB.value = ovB ? ovB.alpha : 0;
  if (ovA) u.oboxA.value.set(...ovA.bbox);
  if (ovB) u.oboxB.value.set(...ovB.bbox);
  u.globe.value = globe;
  atmo.uniforms.globe.value = globe;

  // sol fijo respecto a la cámara (arriba-izquierda) para una iluminación coherente
  const scratch = useMemo(() => new THREE.PerspectiveCamera(), []);
  applyCamera(scratch, C, width / height);
  const right = new THREE.Vector3().setFromMatrixColumn(scratch.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(scratch.matrixWorld, 1);
  const back = new THREE.Vector3().setFromMatrixColumn(scratch.matrixWorld, 2);
  u.sunDir.value.copy(right.multiplyScalar(-0.55).add(up.multiplyScalar(0.55)).add(back.multiplyScalar(0.62)).normalize());
  u.camPos.value.copy(scratch.position);
  atmo.uniforms.camPos.value.copy(scratch.position);

  if (!base) return null; // la textura base se espera con delayRender
  return (
    <ThreeCanvas width={width} height={height} gl={{antialias: true, preserveDrawingBuffer: true}} style={{position: 'absolute', inset: 0}}>
      <color attach="background" args={['#02060c']} />
      <CameraRig cam={C} />
      <Stars opacity={Math.min(1, Math.max(0, (C.alt - 4000) / 6000))} />
      <mesh geometry={sphere} material={mat} />
      {globe > 0.01 ? <mesh geometry={atmoGeo} material={atmo} /> : null}
      <SyncRender tick={`${base?.uuid}|${pA?.uuid}|${pB?.uuid}`} />
    </ThreeCanvas>
  );
};
