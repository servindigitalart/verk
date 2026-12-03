// F1 · capturas de evidencia en 1440 / 768 / 390 → lab/f1/shots/<prototipo>/. Requiere `npm run lab`.
// Uso: node lab/f1/tools/shots.mjs [hero|sculpture|motion|sequence|systems]
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F1 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F1, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f1';
const VP = {
  1440: { viewport: { width: 1440, height: 900 } },
  768: { viewport: { width: 768, height: 1024 }, hasTouch: true },
  390: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
};
const only = process.argv[2];
const b = await chromium.launch({ channel: 'chrome' });
const log = [];
async function shot(dir, name, w, url, { full = false, before, extra = {} } = {}) {
  mkdirSync(join(F1, 'shots', dir), { recursive: true });
  const ctx = await b.newContext({ ...VP[w], ...extra }); const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(B + url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  if (url.includes('force=1')) await p.waitForFunction(() => window.__sculpt && (window.__sculpt.t.firstFrame || window.__sculpt.reason), null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(500);
  if (before) await before(p);
  const file = join('shots', dir, `${name}-${w}.png`);
  await p.screenshot({ path: join(F1, file), fullPage: full });
  const sw = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  log.push(`${file}${sw ? `  ⚠ scroll horizontal ${sw}px` : ''}${errors.length ? '  ⚠ ' + errors.join('; ') : ''}`);
  await ctx.close();
}
const scrollTo = (sel, block = 'start') => (p) => p.evaluate(([s, bl]) => document.querySelector(s).scrollIntoView({ block: bl }), [sel, block]).then(() => p.waitForTimeout(700));
const ALL = [1440, 768, 390];

if (!only || only === 'hero') {
  for (const v of ['a', 'b', 'c', 'd']) for (const w of ALL) await shot('hero', `v${v}`, w, `/hero/?v=${v}`);
  await shot('hero', 'va-mfit', 390, '/hero/?v=a&m=fit');
  await shot('hero', 'va-cta-b', 1440, '/hero/?v=a&cta=b');
  for (const r of ['three', 'webgl2']) await shot('hero', `va-vivo-${r}`, 1440, `/hero/?v=a&r=${r}&force=1`);
  await shot('hero', 'va-sin-js', 1440, '/hero/?v=a', { extra: { javaScriptEnabled: false } });
}
if (!only || only === 'sculpture') {
  for (const r of ['three', 'webgl2', 'poster']) for (const w of ALL) await shot('sculpture', r, w, `/sculpture/?r=${r}&force=1`);
  for (const r of ['three', 'webgl2']) {
    await shot('sculpture', `${r}-despiece`, 1440, `/sculpture/?r=${r}&force=1`, { before: async (p) => { await p.mouse.wheel(0, 1100); await p.waitForTimeout(1400); } });
    await shot('sculpture', `${r}-cursor`, 1440, `/sculpture/?r=${r}&force=1`, { before: async (p) => {
      const bx = await p.locator('[data-sculpture]').boundingBox(); await p.mouse.move(bx.x + bx.width * 0.4, bx.y + bx.height * 0.3); await p.waitForTimeout(1200); } });
  }
  await shot('sculpture', 'reduced-motion', 1440, '/sculpture/?r=three', { extra: { reducedMotion: 'reduce' } });
}
if (!only || only === 'motion') {
  const hover = (sel) => async (p) => { await p.mouse.move(5, 5); await p.waitForFunction(() => window.__pointer); const bx = await p.locator(sel).first().boundingBox(); await p.mouse.move(bx.x + bx.width * 0.7, bx.y + bx.height / 2, { steps: 8 }); await p.waitForTimeout(700); };
  for (const impl of ['motion', 'vanilla']) {
    await shot('motion', `${impl}-hover-cta`, 1440, `/motion/?impl=${impl}`, { before: hover('.ctas .btn-lime') });
    await shot('motion', `${impl}-hover-fila-ink`, 1440, `/motion/?impl=${impl}`, { before: async (p) => { await scrollTo('#s')(p); await hover('.row')(p); } });
  }
  await shot('motion', 'sobre-texto', 1440, '/motion/?impl=vanilla', { before: hover('.note') });
  await shot('motion', 'wordmark-hover-y', 1440, '/motion/?wm=y', { before: hover('.nav-mark') });
  await shot('motion', 'press', 1440, '/motion/?impl=vanilla', { before: async (p) => { await hover('.ctas .btn-lime')(p); await p.mouse.down(); await p.waitForTimeout(200); } });
  for (const w of [768, 390]) await shot('motion', 'tactil', w, '/motion/', { full: true });
  await shot('motion', 'reduced-motion', 1440, '/motion/', { extra: { reducedMotion: 'reduce' }, before: hover('.ctas .btn-lime') });
}
if (!only || only === 'sequence') {
  for (const w of ALL) await shot('sequence', 'completa-estado-final', w, '/sequence/?sweep=cut', { full: true });
  for (const sw of ['clip', 'transform']) for (const w of [1440, 390]) await shot('sequence', `barrido-${sw}-a-medias`, w, `/sequence/?sweep=${sw}`, { before: async (p) => { await p.evaluate(() => scrollTo(0, document.querySelector('.services').offsetTop - innerHeight * 0.5)); await p.waitForTimeout(700); } });
  for (const w of [1440, 390]) await shot('sequence', 'barras-cruzando', w, '/sequence/', { before: async (p) => { await p.evaluate(() => scrollTo(0, document.querySelector('.contact').offsetTop - innerHeight * 0.55)); await p.waitForTimeout(700); } });
  for (const [sel, n] of [['.services', 'nav-violet'], ['.systems', 'nav-ink'], ['.contact', 'nav-lime']]) await shot('sequence', n, 1440, '/sequence/?sweep=cut', { before: async (p) => { await p.evaluate((s) => scrollTo(0, document.querySelector(s).offsetTop + 10), sel); await p.waitForTimeout(700); } });
  await shot('sequence', 'reduced-motion', 390, '/sequence/', { full: true, extra: { reducedMotion: 'reduce' } });
}
if (!only || only === 'systems') {
  for (const [sel, n] of [['.head', 'cabecera'], ['#sis-01', 'sis-01'], ['#sis-04', 'sis-04-sin-logo'], ['#sis-08', 'sis-08-los-fibos'], ['#sis-10', 'sis-10']]) await shot('systems', n, 1440, '/systems/', { before: scrollTo(sel) });
  await shot('systems', 'sis-08-ficha-abierta', 1440, '/systems/', { before: async (p) => { await p.locator('#sis-08 summary').click(); await scrollTo('#sis-08')(p); } });
  for (const w of [768, 390]) await shot('systems', 'completa', w, '/systems/', { full: true, before: async (p) => { await p.evaluate(() => document.querySelectorAll('.sys').forEach((a) => a.classList.add('is-in'))); await p.waitForTimeout(700); } });
  await shot('systems', 'sis-08-sin-js', 390, '/systems/', { extra: { javaScriptEnabled: false }, before: scrollTo('#sis-08') });
}
await b.close();
console.log(log.join('\n'));
