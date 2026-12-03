// F1.2 · genera los pósters (render real, mismo encuadre) → lab/f1/sculpture/poster-{three,webgl2}.avif
import { createRequire } from 'node:module'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { statSync } from 'node:fs';
const F1 = join(dirname(fileURLToPath(import.meta.url)), '..'); const req = createRequire(join(F1, '../../package.json'));
const { chromium } = req('playwright'); const sharp = req('sharp');
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 })).newPage();
for (const r of ['three', 'webgl2']) {
  await p.goto(`http://127.0.0.1:4400/lab/f1/sculpture/?r=${r}&force=1`);
  await p.addStyleTag({ content: '.frame{width:600px!important}.cota,.readout{display:none!important}' });
  await p.waitForFunction(() => window.__sculpt?.t.firstFrame); await p.waitForTimeout(600);
  const png = await p.locator('[data-sculpture]').screenshot();
  const out = join(F1, `sculpture/poster-${r}.avif`);
  await sharp(png).avif({ quality: 55, effort: 9 }).toFile(out);
  console.log(r, (statSync(out).size / 1024).toFixed(2), 'KiB');
}
await b.close();
