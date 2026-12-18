import {loadFont} from '@remotion/fonts';
import {staticFile, getInputProps} from 'remotion';
// fuentes locales (en el render de solo audio no hacen falta y a veces se cuelgan)
const ao = (() => { try { return !!(getInputProps() as any)?.audioOnly; } catch { return false; } })();
export const fontsReady = ao ? Promise.resolve() : Promise.all([
  loadFont({family: 'Lilita', url: staticFile('fonts/lilita.woff2')}),
  loadFont({family: 'Rubik', url: staticFile('fonts/rubik600.woff2'), weight: '600'}),
  loadFont({family: 'Rubik', url: staticFile('fonts/rubik800.woff2'), weight: '800'}),
]);
