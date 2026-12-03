// F2 · hojas comparativas (sharp, ya instalado) → shots/_sheets/. Uso: node lab/f2-exploration/tools/sheets.mjs
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F2 = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(join(F2, '../../package.json'))('sharp');
const S = (f) => join(F2, 'shots', f);
mkdirSync(S('_sheets'), { recursive: true });
// filas de imágenes del mismo alto, separadas 16 px sobre fondo neutro
async function sheet(name, rows, h) {
  const imgs = await Promise.all(rows.map((r) => Promise.all(r.map(async (f) => { const b = await sharp(S(f)).resize({ height: h }).png().toBuffer(); return { b, w: (await sharp(b).metadata()).width }; }))));
  const W = Math.max(...imgs.map((r) => r.reduce((s, i) => s + i.w + 16, 16)));
  const comp = []; let y = 16;
  for (const r of imgs) { let x = 16; for (const i of r) { comp.push({ input: i.b, left: x, top: y }); x += i.w + 16; } y += h + 16; }
  await sharp({ create: { width: W, height: y, channels: 3, background: '#cfcfcf' } }).composite(comp).png().toFile(S(`_sheets/${name}.png`));
  console.log(name, W, '×', y);
}
await sheet('hero-jerarquias-1440', [['hero/tipo-a-sin-campo-1440.png', 'hero/tipo-b-sin-campo-1440.png'], ['hero/tipo-c-sin-campo-1440.png', 'hero/tipo-d-sin-campo-1440.png']], 450);
await sheet('hero-jerarquias-390', [['a', 'b', 'c', 'd'].map((v) => `hero/tipo-${v}-sin-campo-390.png`)], 700);
await sheet('hero-en-contexto', [[1, 2, 3].map((d) => `hero/contexto-a-d${d}-1440.png`), [1, 2, 3].flatMap((d) => [`hero/contexto-a-d${d}-768.png`, `hero/contexto-a-d${d}-390.png`])], 420);
await sheet('campo-tres-direcciones', [[1, 2, 3].map((d) => `field/d${d}-1440.png`), [1, 2, 3].map((d) => `field/d${d}-cursor-1440.png`), [1, 2, 3].map((d) => `field/d${d}-capas-solo-campo-1440.png`)], 360);
await sheet('header-cruce-fade-vs-wipe', [['m30', 'm12', 'p0', 'p12', 'p30'].map((o) => `page/cruce-fade-${o}-1440.png`), ['m30', 'm12', 'p0', 'p12', 'p30'].map((o) => `page/cruce-wipe-${o}-1440.png`)], 90);
await sheet('header-variantes', [['violet', 'cream-warm', 'ink', 'lime'].map((n) => `page/header-${n}-390.png`)], 160);
