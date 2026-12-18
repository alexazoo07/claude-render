import {LILITA, RUBIK600, RUBIK800} from '../engine/fontdata';
// fuentes incrustadas (data url), sin delayRender -> no se cuelga el render
if (typeof document !== 'undefined' && !document.getElementById('hospf')) {
  const el = document.createElement('style'); el.id = 'hospf';
  el.textContent = [
    `@font-face{font-family:'Lilita';src:url(${LILITA}) format('woff2');font-display:block}`,
    `@font-face{font-family:'Rubik';src:url(${RUBIK800}) format('woff2');font-weight:800 900;font-display:block}`,
    `@font-face{font-family:'Rubik';src:url(${RUBIK600}) format('woff2');font-weight:400 700;font-display:block}`,
  ].join('\n');
  document.head.appendChild(el);
}
export const fontsReady = Promise.resolve();
