// Biblioteca de transiciones: devuelve estilos CSS para la capa que entra/sale en función de u (0..1).
import type React from 'react';
import type {Transition} from '../types';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const eio = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

// u = 0 -> la capa todavía no ha entrado; u = 1 -> completamente visible
export const enterStyle = (tr: Transition | undefined, u: number): React.CSSProperties => {
  const e = eio(clamp(u));
  switch (tr?.type ?? 'dissolve') {
    case 'cut':
      return {opacity: u > 0 ? 1 : 0};
    case 'zoomThrough':
      // del mapa al vídeo real: el plano entra desde un zoom fuerte con desenfoque radial simulado
      return {opacity: clamp(e * 1.6), transform: `scale(${1.35 - 0.35 * e})`, filter: `blur(${(1 - e) * 14}px)`};
    case 'whip':
      return {opacity: clamp(e * 2), transform: `translateX(${(1 - e) * 60}%)`, filter: `blur(${(1 - e) * 22}px)`};
    case 'blur':
      return {opacity: e, filter: `blur(${(1 - e) * 18}px)`};
    case 'mask':
      return {clipPath: `circle(${e * 80}% at 50% 50%)`};
    case 'timeWarp':
      return {opacity: e, filter: `sepia(${(1 - e) * 0.8}) contrast(${1 + (1 - e) * 0.3}) brightness(${1 + Math.sin(e * Math.PI) * 0.25})`};
    case 'clouds':
      return {opacity: clamp((u - 0.45) * 4)};
    case 'continuous':
    case 'dissolve':
    default:
      return {opacity: e};
  }
};

// efecto sobre el mapa en el cruce (para whip/blur/zoomThrough entre escenas de mapa)
// IMPORTANTE: nada de `transform` aquí: un transform CSS cambiante sobre el lienzo WebGL (swangle) tumba Chrome en render
// secuencial (en `still` no pasa). El movimiento del cruce lo da la cámara.
export const mapFx = (tr: Transition | undefined, u: number): React.CSSProperties => {
  const k = Math.sin(Math.PI * clamp(u));
  switch (tr?.type) {
    case 'whip':
      return {filter: `blur(${k * 4}px) brightness(${1 + k * 0.15})`};
    case 'blur':
      return {filter: `blur(${k * 3.5}px)`};
    case 'zoomThrough':
      return {filter: `blur(${k * 4}px) brightness(${1 + k * 0.1})`};
    case 'timeWarp':
      return {filter: `sepia(${k * 0.7}) brightness(${1 + k * 0.2})`};
    default:
      return {};
  }
};

export const cloudOpacity = (tr: Transition | undefined, u: number) => (tr?.type === 'clouds' ? Math.sin(Math.PI * clamp(u)) : 0);
