// F3.2 · carga, rendimiento e interacción de las dos propuestas de Sistemas. Requiere `npm run lab`.
// Uso: node lab/f3-generative-experience/tools/measure-portfolio.mjs → portfolio/results.json
// La prueba de «En vivo» de Sonoro carga UNA vez el sitio real (es la función pedida: iframe bajo demanda).
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F3, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f3-generative-experience/portfolio/';
const b = await chromium.launch({ channel: 'chrome' });
const out = { fecha: new Date().toISOString(), resultados: {} };
for (const [pn, prof] of Object.entries({ escritorio: { viewport: { width: 1440, height: 900 } }, 'móvil · CPU ×4': { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, cpu: 4 } }))
for (const pr of ['index', 'collection']) {
  const ctx = await b.newContext(prof); const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu ?? 1 });
  await p.addInitScript(() => { window.__lcp = []; window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), el: e.element?.tagName + '.' + (e.element?.className || '') }); }).observe({ type: 'largest-contentful-paint', buffered: true }); new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto(`${B}?p=${pr}`, { waitUntil: 'networkidle' });
  const iframesInicio = await p.evaluate(() => document.querySelectorAll('iframe').length);
  // recorrido completo para disparar la carga diferida
  await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
  await p.waitForTimeout(600);
  const net = await p.evaluate(() => {
    const r = performance.getEntriesByType('resource'), img = r.filter((e) => e.initiatorType === 'img' || /\.(webp|png|svg|avif)(\?|$)/.test(e.name));
    const kb = (a) => +(a.reduce((s, e) => s + (e.encodedBodySize || e.transferSize || 0), 0) / 1024).toFixed(1);
    return { peticiones: r.length, imagenes: img.length, imagenesKB: kb(img), jsKB: kb(r.filter((e) => /\.js(\?|$)/.test(e.name))), cssKB: kb(r.filter((e) => /\.css(\?|$)/.test(e.name))) };
  });
  // teclado: foco en el primer sistema → Enter abre el panel → flechas cambian de pestaña → Escape cierra y devuelve el foco
  const kb = await p.evaluate(async () => {
    const t = [...document.querySelectorAll('[data-open="SIS-01"]')].find((n) => n.offsetParent);   // el de la propuesta visible
    t.scrollIntoView({ block: 'center' }); t.focus(); return { foco: document.activeElement === t };
  });
  const t0 = Date.now(); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelector('dialog.sys-panel')?.open, null, { timeout: 5000 }); const abrir = Date.now() - t0;
  const dlg1 = await p.evaluate(() => ({ abierto: document.querySelector('dialog').open, focoDentro: document.querySelector('dialog').contains(document.activeElement), panelesVisibles: [...document.querySelectorAll('[role=tabpanel]')].filter((x) => !x.hidden).length }));
  await p.focus('#sp-t0'); await p.keyboard.press('ArrowRight');
  const tab = await p.evaluate(() => ({ seleccionada: document.querySelector('[role=tab][aria-selected=true]').textContent, focoEnPestaña: document.activeElement.id }));
  await p.keyboard.press('ArrowRight');                                              // «En vivo» de Sonoro (embebible)
  const t1 = Date.now(); await p.click('.sp-load'); let carga = null;
  try { await p.waitForFunction(() => window.__pf.iframeLoads.length > 0, null, { timeout: 20000 }); carga = await p.evaluate(() => window.__pf.iframeLoads[0].ms); } catch { carga = 'sin respuesta en 20 s'; }
  const iframesTrasCargar = await p.evaluate(() => document.querySelectorAll('iframe').length);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  const cierre = await p.evaluate(() => ({ cerrado: !document.querySelector('dialog').open, iframes: document.querySelectorAll('iframe').length, focoDevuelto: document.activeElement?.dataset?.open === 'SIS-01' }));
  // casos de «En vivo»: PRISMA (DENY), Los Fibos (en espera), DocLink (sin URL)
  const casos = {};
  for (const id of ['SIS-03', 'SIS-08', 'SIS-02']) {
    await p.evaluate((i) => [...document.querySelectorAll(`[data-open="${i}"]`)].find((n) => n.offsetParent).click(), id);
    await p.waitForFunction(() => document.querySelector('dialog.sys-panel')?.open); await p.click('#sp-t2');
    casos[id] = await p.evaluate(() => ({ mensaje: document.querySelector('#sp-p2').textContent.trim().replace(/\s+/g, ' ').slice(0, 140), iframes: document.querySelectorAll('iframe').length, enlaceActivo: !!document.querySelector('#sp-p2 a[href^="http"], .sp-links a[href^="http"]') }));
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  }
  const vit = await p.evaluate(() => ({ lcp: window.__lcp.at(-1), cls: +window.__cls.toFixed(4) }));
  out.resultados[`${pn} · ${pr}`] = { iframesAlCargar: iframesInicio, red: net, lcp: vit.lcp, cls: vit.cls, teclado: { ...kb, abrirPanel_ms: abrir, ...dlg1, ...tab }, sonoroEnVivo: { carga_ms: carga, iframes: iframesTrasCargar, ...cierre }, casos };
  console.log(`${pn} · ${pr}`, JSON.stringify(out.resultados[`${pn} · ${pr}`]).slice(0, 600));
  await ctx.close();
}
await b.close();
writeFileSync(join(F3, 'portfolio/results.json'), JSON.stringify(out, null, 2) + '\n');
