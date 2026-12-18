import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';
// fuentes locales
export const fontsReady = Promise.all([
  loadFont({family: 'Lilita', url: staticFile('fonts/lilita.woff2')}),
  loadFont({family: 'Rubik', url: staticFile('fonts/rubik600.woff2'), weight: '600'}),
  loadFont({family: 'Rubik', url: staticFile('fonts/rubik800.woff2'), weight: '800'}),
]);
