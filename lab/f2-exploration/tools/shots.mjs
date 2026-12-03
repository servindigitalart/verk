// F2 · capturas de evidencia en 1440 / 768 / 390 → lab/f2-exploration/shots/<grupo>/. Requiere `npm run lab`.
// Uso: node lab/f2-exploration/tools/shots.mjs [hero|field|page]
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F2 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F2, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f2-exploration';
const VP = { 1440: { viewport: { width: 1440, height: 900 } }, 768: { viewport: { width: 768, height: 1024 }, hasTouch: true }, 390: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } };
const ALL = [1440, 768, 390];
const only = process.argv[2];
const b = await chromium.launch({ channel: 'chrome' });
const log = [];
async function shot(dir, name, w, url, { full = false, before, extra = {}, clip } = {}) {
  mkdirSync(join(F2, 'shots', dir), { recursive: true });
  const ctx = await b.newContext({ ...VP[w], ...extra }); const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(B + url, { waitUntil: 'networkidle' });
  if (extra.javaScriptEnabled !== false) {
    await p.evaluate(() => document.fonts.ready);
    if (url.includes('d=') && !url.includes('d=0')) await p.waitForFunction(() => window.__field?.t.firstFrame || window.__field?.reason, null, { timeout: 15000 }).catch(() => {});
  }
  await p.waitForTimeout(600);
  if (before) await before(p);
  const file = join('shots', dir, `${name}-${w}.png`);
  await p.screenshot({ path: join(F2, file), fullPage: full, clip: clip?.(w) });
  const sw = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  log.push(`${file}${sw ? `  ⚠ scroll horizontal ${sw}px` : ''}${errors.length ? '  ⚠ ' + errors.join('; ') : ''}`);
  await ctx.close();
}
const pointer = (fx, fy) => async (p) => { const v = p.viewportSize(); await p.mouse.move(v.width * fx, v.height * fy, { steps: 12 }); await p.waitForTimeout(900); };
const scrollFrac = (f) => async (p) => { await p.evaluate((f) => scrollTo(0, innerHeight * f), f); await p.waitForTimeout(700); };

if (!only || only === 'hero') {
  for (const v of ['a', 'b', 'c', 'd']) for (const w of ALL) await shot('hero', `tipo-${v}-sin-campo`, w, `/hero/?v=${v}&d=0`);
  for (const d of [1, 2, 3]) for (const w of ALL) await shot('hero', `contexto-a-d${d}`, w, `/hero/?v=a&d=${d}`);
  await shot('hero', 'sin-js', 1440, '/hero/?v=a', { extra: { javaScriptEnabled: false } });
  await shot('hero', 'reduced-motion-d1', 390, '/hero/?v=a&d=1', { extra: { reducedMotion: 'reduce' } });
}
if (!only || only === 'field') {
  for (const d of [1, 2, 3]) {
    for (const w of ALL) await shot('field', `d${d}`, w, `/field/?d=${d}`);
    await shot('field', `d${d}-cursor`, 1440, `/field/?d=${d}`, { before: pointer(.62, .45) });
    await shot('field', `d${d}-scroll-40`, 1440, `/field/?d=${d}`, { before: scrollFrac(.4) });
    await shot('field', `d${d}-capas-solo-campo`, 1440, `/field/?d=${d}&layers=field`);
  }
  await shot('field', 'd1-capas-solo-marca', 1440, '/field/?d=1&layers=mark');
}
if (only === 'cruce' || !only || only === 'page') {
  for (const w of ALL) await shot('page', 'completa-corte', w, '/page/?t=cut', { full: true });
  // El borde Método (cream-warm) → Sistemas (ink) atravesando la píldora (cambia de píldora ink a cream): fade frente a wipe
  for (const fx of ['fade', 'wipe']) for (const off of [-30, -12, 0, 12, 30]) {
    await shot('page', `cruce-${fx}-${off < 0 ? 'm' : 'p'}${Math.abs(off)}`, 1440, `/page/?h=geo&fx=${fx}`, {
      before: async (p) => { await p.evaluate((o) => { const pill = document.querySelector('[data-pill]'); const r = pill.getBoundingClientRect(); scrollTo(0, document.querySelector('#sistemas').offsetTop - (r.top + r.height / 2) + o); }, off); await p.waitForTimeout(80); },
      clip: () => ({ x: 420, y: 0, width: 600, height: 90 }),
    });
  }
  for (const w of ALL) for (const [sec, n] of [['#servicios', 'violet'], ['#metodo', 'cream-warm'], ['#sistemas', 'ink'], ['#contacto', 'lime']]) await shot('page', `header-${n}`, w, '/page/?debug=1', { before: async (p) => { await p.evaluate((s) => scrollTo(0, document.querySelector(s).offsetTop + 30), sec); await p.waitForTimeout(500); }, clip: (w) => ({ x: 0, y: 0, width: w, height: 160 }) });
  await shot('page', 'reveal-a-medias', 1440, '/page/?t=reveal', { before: async (p) => { await p.evaluate(() => scrollTo(0, document.querySelector('#metodo').offsetTop - 200)); await p.waitForTimeout(160); } });
  await shot('page', 'menu-abierto', 390, '/page/', { before: async (p) => { await p.click('.nav-toggle'); await p.waitForTimeout(300); } });
  await shot('page', 'movil-oculto-al-bajar', 390, '/page/', { before: async (p) => { await p.mouse.wheel(0, 900); await p.waitForTimeout(700); } });
}
await b.close();
console.log(log.join('\n'));
