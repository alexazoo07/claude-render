// Carga perezosa y determinista de datos geográficos (Natural Earth preprocesado en public/geo).
import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import type {LonLat} from '../types';

type Geom = {type: 'Polygon' | 'MultiPolygon'; coordinates: any};
export type Country = {n: string; en: string; iso2: string; c: LonLat; b: [number, number, number, number]; pop?: number; g: Geom};
export type GeoDB = {
  countries: Record<string, Country>;
  hi?: Record<string, Geom>;
  rivers?: {n: string; en: string; r: number; g: any; t: string}[];
  regions?: {n: string; en: string; f: string; b: number[]; g: Geom}[];
  admin1: Record<string, Record<string, {g: Geom; en: string; c: LonLat}>>;
  eez: Record<string, {g: Geom; area_km2_aprox: number}>;
};

const cache: Record<string, any> = {};
const pending: Record<string, Promise<any>> = {};
const load = (name: string) => {
  if (cache[name]) return Promise.resolve(cache[name]);
  if (!pending[name])
    pending[name] = fetch(staticFile(`geo/${name}.json`))
      .then((r) => r.json())
      .then((j) => (cache[name] = j));
  return pending[name];
};

export type GeoNeeds = {hi?: boolean; rivers?: boolean; regions?: boolean; admin1?: string[]; eez?: string[]};

export const useGeo = (needs: GeoNeeds): GeoDB | null => {
  const files = ['countries50', needs.hi && 'countries10', needs.rivers && 'rivers', needs.regions && 'regions',
    ...(needs.admin1 ?? []).map((k) => 'admin1_' + k), ...(needs.eez ?? []).map((k) => 'eez_' + k)].filter(Boolean) as string[];
  const ready = files.every((f) => cache[f]);
  const [, set] = useState(0);
  const [handle] = useState(() => (ready ? null : delayRender('geo ' + files.join(','), {timeoutInMilliseconds: 120000})));
  useEffect(() => {
    if (ready) return;
    Promise.all(files.map(load)).then(() => {
      set((x) => x + 1);
      if (handle !== null) continueRender(handle);
    });
  }, [ready]);
  if (!files.every((f) => cache[f])) return null;
  const admin1: GeoDB['admin1'] = {}, eez: GeoDB['eez'] = {};
  for (const k of needs.admin1 ?? []) admin1[k] = cache['admin1_' + k];
  for (const k of needs.eez ?? []) eez[k] = cache['eez_' + k];
  return {countries: cache.countries50, hi: cache.countries10, rivers: cache.rivers, regions: cache.regions, admin1, eez};
};

export const countryGeom = (db: GeoDB, iso3: string, hi: boolean, admin1?: string): Geom | null =>
  admin1 ? db.admin1?.[iso3]?.[admin1]?.g ?? null : (hi && db.hi?.[iso3]) || db.countries[iso3]?.g || null;

// centro de anclaje (para etiquetas y para mover siluetas)
export const anchorOf = (db: GeoDB, iso3: string, admin1?: string): LonLat | null =>
  admin1 ? db.admin1?.[iso3]?.[admin1]?.c ?? null : db.countries[iso3]?.c ?? null;

export const geomBBox = (g: Geom): [number, number, number, number] => {
  let b: [number, number, number, number] = [180, 90, -180, -90];
  for (const poly of polygonsOf(g)) for (const ring of poly) for (const [x, y] of ring) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
  return b;
};

export const polygonsOf = (g: Geom): LonLat[][][] => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);

export const findRiver = (db: GeoDB, name: string) => {
  const n = name.toLowerCase();
  return (db.rivers ?? []).filter((r) => r.en.toLowerCase() === n || r.n.toLowerCase() === n);
};
export const findRegion = (db: GeoDB, name: string) => {
  const n = name.toLowerCase();
  return (db.regions ?? []).find((r) => r.en.toLowerCase() === n || (r.n || '').toLowerCase() === n);
};
