// [0] «Construimos sistemas.» [1] «No sitios.» [2] «Construimos» [3] «sistemas.»
// F2 · mide en el navegador el ancho de cada línea del H1 por variante tipográfica (NHG local) → constantes k para
// font-size = ancho disponible / k. Así el H1 se ajusta solo con CSS (sin JS, sin salto de layout).
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F2 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F2, '../../package.json'))('playwright');
const V = {
  a: [['NHG Text', 700, -0.045], ['NHG Text', 700, -0.045]],
  b: [['NHG Text', 500, -0.04], ['NHG Text', 500, -0.04]],
  c: [['NHG Display', 450, -0.035], ['NHG Display', 450, -0.035]],
  d: [['NHG Text', 700, -0.045], ['NHG Display', 300, -0.03]],
};
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
await p.goto('http://127.0.0.1:4400/lab/f2-exploration/hero/');
const out = await p.evaluate(async (V) => {
  const r = {};
  for (const [v, lines] of Object.entries(V)) {
    r[v] = [];
    for (const [i, [fam, w, tr]] of [...lines.entries(), [2, lines[0]], [3, lines[0]]]) {
      await document.fonts.load(`${w} 100px "${fam}"`);
      const s = document.createElement('span');
      s.style.cssText = `position:absolute;white-space:nowrap;font:${w} 100px "${fam}";letter-spacing:${tr}em;font-kerning:normal`;
      s.textContent = ['Construimos sistemas.', 'No sitios.', 'Construimos', 'sistemas.'][i];
      document.body.append(s); r[v].push(+(s.getBoundingClientRect().width / 100).toFixed(3)); s.remove();
    }
  }
  return r;
}, V);
await b.close();
writeFileSync(join(F2, 'hero/type-k.json'), JSON.stringify({ nota: 'ancho de la línea / font-size, medido en Chrome con NHG local', ...out }, null, 2) + '\n');
console.log(out);
