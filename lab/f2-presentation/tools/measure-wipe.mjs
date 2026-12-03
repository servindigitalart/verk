// F2 · presentación · coste del header wipe frente a fade y a una base sin detección. Requiere `npm run lab`.
// Uso: node lab/f2-presentation/tools/measure-wipe.mjs → lab/f2-presentation/wipe-results.json
// Sin tocar header.js: un init script envuelve los listeners de `scroll` de window para cronometrarlos, y CDP
// Performance.getMetrics da el tiempo de recálculo de estilo y layout de todo el recorrido.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const P = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(P, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f2-exploration/page/';
const MODES = { wipe: 'h=geo&fx=wipe', fade: 'h=geo&fx=fade', 'base sin detección': 'h=none' };
const PROFILES = { 'escritorio 1440': { viewport: { width: 1440, height: 900 }, cpu: 1 }, 'móvil 390 · CPU ×4': { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, cpu: 4 } };
const SPEEDS = { lento: 6, rápido: 140 };
const INIT = () => {
  window.__hs = []; window.__long = []; window.__raf = [];
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    if (this === window && type === 'scroll' && typeof fn === 'function') { const g = fn; fn = function (e) { const t = performance.now(); g.call(this, e); window.__hs.push(performance.now() - t); }; }
    return add.call(this, type, fn, opts);
  };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
};
const stat = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return { n: a.length, media: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(3), p95: +s[Math.floor(s.length * .95)].toFixed(3), max: +s[s.length - 1].toFixed(3) }; };
const b = await chromium.launch({ channel: 'chrome' });
const out = { fecha: new Date().toISOString(), metodo: 'Recorrido completo abajo y arriba dentro de la página (scrollBy por frame: lento 6 px, rápido 140 px). JS del header = tiempo dentro de sus listeners de scroll. Estilo + layout = (RecalcStyleDuration + LayoutDuration) de CDP / frames. Frame lento = intervalo de rAF > 20 ms. Chrome, este Mac (AMD R9 M370X).', resultados: {} };
for (const [pn, prof] of Object.entries(PROFILES)) for (const [sn, px] of Object.entries(SPEEDS)) for (const [mn, mq] of Object.entries(MODES)) {
  const ctx = await b.newContext(prof); const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu }); await cdp.send('Performance.enable');
  await p.addInitScript(INIT);
  await p.goto(`${B}?${mq}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
  await p.evaluate(() => { window.__hs.length = 0; window.__long.length = 0; });
  const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const frames = await p.evaluate((px) => new Promise((res) => {
    const max = document.documentElement.scrollHeight - innerHeight; let dir = 1, last = 0, n = 0; const iv = [];
    const f = (t) => { if (last) iv.push(t - last); last = t; n++; scrollBy(0, px * dir); if (dir > 0 && scrollY >= max - 1) dir = -1; else if (dir < 0 && scrollY <= 0) return res(iv); requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }), px);
  const m1 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const r = await p.evaluate(() => ({ hs: window.__hs, long: window.__long }));
  const key = `${pn} · ${sn} · ${mn}`;
  out.resultados[key] = {
    frames: frames.length, framesLentos: frames.filter((x) => x > 20).length,
    headerScroll_ms: stat(r.hs),
    estiloLayoutPorFrame_ms: +(((m1.RecalcStyleDuration - m0.RecalcStyleDuration) + (m1.LayoutDuration - m0.LayoutDuration)) * 1000 / frames.length).toFixed(3),
    scriptTotal_ms: +((m1.ScriptDuration - m0.ScriptDuration) * 1000).toFixed(1),
    tareasLargas: r.long,
  };
  console.log(key, JSON.stringify({ lentos: `${out.resultados[key].framesLentos}/${frames.length}`, header: out.resultados[key].headerScroll_ms && `${out.resultados[key].headerScroll_ms.media}/${out.resultados[key].headerScroll_ms.max}`, estiloLayout: out.resultados[key].estiloLayoutPorFrame_ms, long: r.long }));
  await ctx.close();
}
await b.close();
writeFileSync(join(P, 'wipe-results.json'), JSON.stringify(out, null, 2) + '\n');
