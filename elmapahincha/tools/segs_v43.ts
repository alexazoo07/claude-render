import {SEGS, HOOK, FIN0, OUT0, V43_TOTAL} from '../src/v43/Video43';
const t = (f: number) => { const s = Math.floor(f / 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
console.log(t(0), 'hook'); console.log(t(HOOK), 'legend');
let r = '';
for (const s of SEGS) { const reg = (s.e as any).region; if (reg !== r) { console.log(t(s.from), 'REGION', reg); r = reg; } console.log('  ', t(s.from), s.kind, s.kind === 'focus' ? (s.e as any).k : s.kind === 'group' ? (s.e as any).title : 'cta'); }
console.log(t(FIN0), 'final'); console.log(t(OUT0), 'outro'); console.log(t(V43_TOTAL), 'end');
