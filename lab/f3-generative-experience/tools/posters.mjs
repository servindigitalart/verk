// F3 · fallback estático: un póster AVIF por variante, solo el campo (sin texto ni marca, que son DOM y siempre se ven).
// Se muestra solo si el campo no arranca (sin WebGL2, sin render targets float, Save-Data o error), nunca compite por el LCP.
// Uso: node lab/f3-generative-experience/tools/posters.mjs  (requiere npm run lab)
import { createRequire } from 'node:module'; import { mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(F3, '../../package.json'));
const { chromium } = req('playwright'); const sharp = req('sharp');
mkdirSync(join(F3, 'posters'), { recursive: true });
const b = await chromium.launch({ channel: 'chrome' });
for (const v of ['liquid', 'fluid', 'reaction']) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(`http://127.0.0.1:4400/lab/f3-generative-experience/hero/?v=${v}&mode=auto&bare`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.__f3?.T.firstFrame, null, { timeout: 20000 });
  await p.waitForTimeout(v === 'reaction' ? 14000 : 7000);   // la reacción-difusión necesita tiempo para crecer
  await p.evaluate(() => window.__f3.pause(true));
  await p.addStyleTag({ content: '.hero > :not(.field-canvas){visibility:hidden!important}' });
  await p.waitForTimeout(200);
  const png = await p.locator('.hero').screenshot();
  const out = join(F3, 'posters', `${v}.avif`);
  await sharp(png).resize({ width: 1440 }).avif({ quality: 55, effort: 6 }).toFile(out);
  console.log(v, (statSync(out).size / 1024).toFixed(0), 'KiB');
  await p.close();
}
await b.close();
