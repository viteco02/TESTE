import {continueRender, delayRender, staticFile} from 'remotion';
const faces: [string, string, string, string][] = [
  ['Inter Tight', 'fonts/inter-tight-latin-700-normal.woff2', '700', 'normal'],
  ['Inter Tight', 'fonts/inter-tight-latin-800-normal.woff2', '800', 'normal'],
  ['Inter Tight', 'fonts/inter-tight-latin-900-normal.woff2', '900', 'normal'],
  ['Instrument Serif', 'fonts/instrument-serif-latin-400-normal.woff2', '400', 'normal'],
  ['Instrument Serif', 'fonts/instrument-serif-latin-400-italic.woff2', '400', 'italic'],
  ['Montserrat', 'fonts/montserrat-latin-700-normal.woff2', '700', 'normal'],
  ['Montserrat', 'fonts/montserrat-latin-800-normal.woff2', '800', 'normal'],
  ['Open Sans', 'fonts/open-sans-latin-600-normal.woff2', '600', 'normal'],
];
let started = false;
export const loadFonts = () => {
  if (started) return; started = true;
  const h = delayRender('fonts');
  Promise.all(faces.map(([fam, url, weight, style]) => new FontFace(fam, `url(${staticFile(url)})`, {weight, style}).load().then((f) => document.fonts.add(f))))
    .then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
};
