// F2 · presentación · capturas 1440 / 768 / 390 → lab/f2-presentation/shots/. Requiere `npm run lab`.
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const P = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(P, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f2-presentation';
const VP = { 1440: { viewport: { width: 1440, height: 900 } }, 768: { viewport: { width: 768, height: 1024 }, hasTouch: true }, 390: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } };
const b = await chromium.launch({ channel: 'chrome' });
const log = [];
async function shot(name, w, url, { before, extra = {}, full = false } = {}) {
  mkdirSync(join(P, 'shots'), { recursive: true });
  const ctx = await b.newContext({ ...VP[w], ...extra }); const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(B + url, { waitUntil: 'networkidle' });
  if (extra.javaScriptEnabled !== false) { await p.evaluate(() => document.fonts.ready); if (url.includes('/hero/')) await p.waitForFunction(() => window.__field?.t.firstFrame || window.__field?.reason, null, { timeout: 15000 }).catch(() => {}); }
  await p.waitForTimeout(1600);
  if (before) await before(p);
  await p.screenshot({ path: join(P, 'shots', `${name}-${w}.png`), fullPage: full });
  const sw = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  log.push(`${name}-${w}${sw ? `  ⚠ scroll horizontal ${sw}px` : ''}${errors.length ? '  ⚠ ' + errors.join('; ') : ''}`);
  await ctx.close();
}
for (const [d, n] of [[1, 'isolineas'], [3, 'trama']]) {
  for (const w of [1440, 768, 390]) await shot(`hero-${n}`, w, `/hero/?d=${d}`);
  await shot(`hero-${n}-entrada`, 1440, `/hero/?d=${d}`, { before: async (p) => { await p.evaluate(() => window.__replay()); await p.waitForTimeout(220); } });
  await shot(`hero-${n}-salida`, 1440, `/hero/?d=${d}`, { before: async (p) => { await p.evaluate(() => scrollTo(0, innerHeight * .35)); await p.waitForTimeout(500); } });
  await shot(`hero-${n}-cursor`, 1440, `/hero/?d=${d}&tour=1`, { before: async (p) => { await p.mouse.move(1100, 330, { steps: 14 }); await p.waitForTimeout(900); } });
  await shot(`hero-${n}-reduced-motion`, 390, `/hero/?d=${d}`, { extra: { reducedMotion: 'reduce' } });
}
await shot('hero-sin-js', 1440, '/hero/?d=1', { extra: { javaScriptEnabled: false } });
await shot('decisiones', 1440, '/', { full: true });
await shot('decisiones', 390, '/', { full: true });
await shot('comparacion', 1440, '/compare/');
await shot('header-demo', 1440, '/header/');
await b.close();
console.log(log.join('\n'));
