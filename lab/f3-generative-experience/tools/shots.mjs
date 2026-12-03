// F3 · capturas de evidencia en 1440 / 768 / 390 → shots/<grupo>/ y hojas comparativas en shots/_sheets/. Requiere `npm run lab`.
// Uso: node lab/f3-generative-experience/tools/shots.mjs [hero|portfolio|header|page|sheets]
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(F3, '../../package.json'));
const { chromium } = req('playwright'); const sharp = req('sharp');
const B = 'http://127.0.0.1:4400/lab/f3-generative-experience';
const VP = { 1440: { viewport: { width: 1440, height: 900 } }, 768: { viewport: { width: 768, height: 1024 }, hasTouch: true }, 390: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } };
const ALL = [1440, 768, 390];
const only = process.argv[2];
const b = await chromium.launch({ channel: 'chrome' });
const log = [];
const S = (f) => join(F3, 'shots', f);
async function shot(dir, name, w, url, { before, extra = {}, full = false, wait = 2500, clip } = {}) {
  mkdirSync(S(dir), { recursive: true });
  const ctx = await b.newContext({ ...VP[w], ...extra }); const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(B + url, { waitUntil: 'networkidle' });
  if (extra.javaScriptEnabled !== false) await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(wait);
  if (full) { await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } scrollTo(0, 0); }); await p.waitForTimeout(800); }
  if (before) await before(p);
  await p.screenshot({ path: S(`${dir}/${name}-${w}.png`), fullPage: full, clip: clip?.(w) });
  const sw = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  log.push(`${dir}/${name}-${w}${sw ? `  ⚠ scroll horizontal ${sw}px` : ''}${errors.length ? '  ⚠ ' + errors.join('; ') : ''}`);
  await ctx.close();
}
const V = ['liquid', 'fluid', 'reaction'];
if (!only || only === 'hero') {
  for (const v of V) {
    for (const w of ALL) await shot('hero', v, w, `/hero/?v=${v}`, { wait: v === 'reaction' ? 9000 : 4000 });
    await shot('hero', `${v}-cursor`, 1440, `/hero/?v=${v}&tour`, { wait: 3500, before: async (p) => { await p.mouse.move(700, 600); await p.mouse.move(1100, 420, { steps: 30 }); await p.waitForTimeout(600); } });
    await shot('hero', `${v}-rafaga`, 1440, `/hero/?v=${v}`, { wait: 3500, before: async (p) => { await p.mouse.click(1000, 600); await p.waitForTimeout(450); } });
    await shot('hero', `${v}-salida`, 1440, `/hero/?v=${v}`, { wait: 3500, before: async (p) => { await p.evaluate(() => scrollTo(0, innerHeight * .35)); await p.waitForTimeout(500); } });
    await shot('hero', `${v}-reduced-motion`, 390, `/hero/?v=${v}`, { extra: { reducedMotion: 'reduce' }, wait: 3000 });
    await shot('hero', `${v}-fallback`, 1440, `/hero/?v=${v}`, { wait: 1500, before: async (p) => { await p.evaluate(() => { const h = document.querySelector('.hero'); window.__f3?.pause(true); h.dataset.fieldOff = 'simulado'; h.querySelector('.field-canvas')?.remove(); }); await p.waitForTimeout(600); } });
  }
  await shot('hero', 'sin-js', 1440, '/hero/?v=liquid', { extra: { javaScriptEnabled: false }, wait: 500 });
  await shot('hero', 'comparacion', 1440, '/compare/', { wait: 6000 });
}
if (!only || only === 'portfolio') {
  for (const pr of ['index', 'collection']) {
    for (const w of ALL) await shot('portfolio', pr, w, `/portfolio/?p=${pr}`, { full: true, wait: 800 });
    await shot('portfolio', `${pr}-panel`, 1440, `/portfolio/?p=${pr}`, { wait: 800, before: async (p) => { await p.evaluate(() => [...document.querySelectorAll('[data-open="SIS-05"]')].find((n) => n.offsetParent).click()); await p.waitForTimeout(500); } });
    await shot('portfolio', `${pr}-panel`, 390, `/portfolio/?p=${pr}`, { wait: 800, before: async (p) => { await p.evaluate(() => [...document.querySelectorAll('[data-open="SIS-08"]')].find((n) => n.offsetParent).click()); await p.waitForTimeout(500); } });
  }
  await shot('portfolio', 'index-visor-hover', 1440, '/portfolio/?p=index', { wait: 800, before: async (p) => { await p.evaluate(() => document.querySelector('#sistemas').scrollIntoView()); await p.waitForTimeout(300); await p.hover('[data-open="SIS-07"]'); await p.waitForTimeout(500); } });
  await shot('portfolio', 'panel-arquitectura', 1440, '/portfolio/?p=collection', { wait: 800, before: async (p) => { await p.evaluate(() => [...document.querySelectorAll('[data-open="SIS-08"]')].find((n) => n.offsetParent).click()); await p.click('#sp-t1'); await p.waitForTimeout(400); } });
  await shot('portfolio', 'panel-en-vivo-bloqueado', 1440, '/portfolio/?p=collection', { wait: 800, before: async (p) => { await p.evaluate(() => [...document.querySelectorAll('[data-open="SIS-10"]')].find((n) => n.offsetParent).click()); await p.click('#sp-t2'); await p.waitForTimeout(400); } });
}
if (!only || only === 'header') {
  for (const ind of ['route', 'mark', 'coords', 'route-mark']) for (const w of ALL) for (const [sec, n] of [['#servicios', 'violet'], ['#metodo', 'cream-warm'], ['#sistemas', 'ink'], ['#contacto', 'lime']]) {
    await shot('header', `${ind}-${n}`, w, `/page/?nofield&ind=${ind}`, { wait: 600, clip: (w) => ({ x: 0, y: 0, width: w, height: 90 }), before: async (p) => { await p.evaluate((s) => scrollTo(0, document.querySelector(s).offsetTop + 260), sec); await p.waitForTimeout(120); await p.evaluate((s) => scrollTo(0, document.querySelector(s).offsetTop + 250), sec); await p.waitForTimeout(400); } });
  }
  await shot('header', 'cruce-wipe', 1440, '/page/?nofield&ind=route-mark', { wait: 600, clip: () => ({ x: 380, y: 0, width: 680, height: 90 }), before: async (p) => { await p.evaluate(() => { const pill = document.querySelector('[data-pill]'), r = pill.getBoundingClientRect(); scrollTo(0, document.querySelector('#sistemas').offsetTop - (r.top + r.height / 2)); }); await p.waitForTimeout(300); } });
  await shot('header', 'menu-movil', 390, '/page/?nofield&ind=coords', { wait: 600, before: async (p) => { await p.click('.nav-toggle'); await p.waitForTimeout(300); } });
  await shot('header', 'comparacion', 1440, '/header/', { wait: 2500 });
}
if (!only || only === 'page') {
  for (const w of ALL) await shot('page', 'completa-liquid-ruta-indice', w, '/page/?v=liquid&ind=route-mark&p=index', { full: true, wait: 3000 });
  for (const w of ALL) await shot('page', 'completa-reaction-coords-coleccion', w, '/page/?v=reaction&ind=coords&p=collection', { full: true, wait: 6000 });
}
await b.close();
console.log(log.filter((l) => l.includes('⚠')).join('\n') || 'sin advertencias', `\n${log.length} capturas`);

// ── hojas comparativas ──
if (!only || only === 'sheets' || only === 'hero' || only === 'header') {
  mkdirSync(S('_sheets'), { recursive: true });
  const sheet = async (name, rows, h) => {
    const imgs = await Promise.all(rows.map((r) => Promise.all(r.map(async (f) => { const buf = await sharp(S(f)).resize({ height: h }).png().toBuffer(); return { buf, w: (await sharp(buf).metadata()).width }; }))));
    const W = Math.max(...imgs.map((r) => r.reduce((s, i) => s + i.w + 14, 14)));
    const comp = []; let y = 14;
    for (const r of imgs) { let x = 14; for (const i of r) { comp.push({ input: i.buf, left: x, top: y }); x += i.w + 14; } y += h + 14; }
    await sharp({ create: { width: W, height: y, channels: 3, background: '#bdbdbd' } }).composite(comp).png().toFile(S(`_sheets/${name}.png`));
  };
  try {
    await sheet('halftone-tres-variantes', [V.map((v) => `hero/${v}-1440.png`), V.map((v) => `hero/${v}-cursor-1440.png`), V.map((v) => `hero/${v}-salida-1440.png`)], 340);
    await sheet('halftone-movil', [V.flatMap((v) => [`hero/${v}-768.png`, `hero/${v}-390.png`])], 520);
    await sheet('header-indicadores', ['route', 'mark', 'coords', 'route-mark'].map((i) => ['violet', 'cream-warm', 'ink', 'lime'].map((n) => `header/${i}-${n}-1440.png`)), 60);
    await sheet('header-indicadores-movil', ['route', 'mark', 'coords', 'route-mark'].map((i) => ['violet', 'cream-warm', 'ink', 'lime'].map((n) => `header/${i}-${n}-390.png`)), 70);
  } catch (e) { console.log('hojas:', e.message); }
}
