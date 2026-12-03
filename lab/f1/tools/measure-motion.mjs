// F1.3 · compara los animadores del cursor (Motion frente a vanilla) con el mismo recorrido del puntero.
// Uso: node lab/f1/tools/measure-motion.mjs → lab/f1/motion/results.json
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F1 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F1, '../../package.json'))('playwright');
const b = await chromium.launch({ channel: 'chrome' });
const res = {};
for (const impl of ['motion', 'vanilla']) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
  await p.goto(`http://127.0.0.1:4400/lab/f1/motion/?impl=${impl}`, { waitUntil: 'load' });
  await p.mouse.move(200, 300); await p.waitForFunction(() => window.__pointer?.active); await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.__ptr = [0, 0]; addEventListener('pointermove', (e) => { window.__ptr = [e.clientX, e.clientY]; });
    const c = document.querySelector('.cursor'); window.__s = [];
    const f = () => { const m = new DOMMatrix(getComputedStyle(c).transform); window.__s.push([m.m41, m.m42, ...window.__ptr]); if (!window.__end) requestAnimationFrame(f); }; requestAnimationFrame(f);
  });
  const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  for (let i = 0; i < 150; i++) { await p.mouse.move(200 + i * 6, 300 + Math.sin(i / 8) * 160); await p.waitForTimeout(12); }
  await p.waitForTimeout(600);
  const m1 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  const s = await p.evaluate(() => { window.__end = true; return window.__s; });
  const lag = s.map(([x, y, px, py]) => Math.hypot(px - x, py - y));
  let back = 0; for (let i = 2; i < s.length; i++) { // saltos: el cursor retrocede respecto a su propio movimiento
    const d1 = [s[i - 1][0] - s[i - 2][0], s[i - 1][1] - s[i - 2][1]], d2 = [s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]];
    if (d1[0] * d2[0] + d1[1] * d2[1] < -4) back++;
  }
  const sorted = [...lag].sort((a, z) => a - z);
  res[impl] = {
    muestras: s.length, retraso_px: { media: +(lag.reduce((a, z) => a + z, 0) / lag.length).toFixed(1), p95: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1) },
    retrocesos: back, finalConvergido_px: +lag[lag.length - 1].toFixed(2),
    script_ms: +((m1.ScriptDuration - m0.ScriptDuration) * 1000).toFixed(1), tareas_ms: +((m1.TaskDuration - m0.TaskDuration) * 1000).toFixed(1),
  };
  // reposo: ningún rAF tras converger
  const idle = await p.evaluate(async () => { let n = 0; const raf = requestAnimationFrame; window.requestAnimationFrame = (f) => { n++; return raf(f); }; await new Promise((r) => setTimeout(r, 1500)); window.requestAnimationFrame = raf; return n; });
  res[impl].rafEnReposo_1_5s = idle;
  await ctx.close();
}
// reduced-motion y táctil: el cursor no se crea
for (const [name, opt] of [['reduced-motion', { reducedMotion: 'reduce' }], ['táctil-390', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]]) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, ...opt }); const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:4400/lab/f1/motion/?impl=motion', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  res[name] = await p.evaluate(() => ({ cursorEnDOM: !!document.querySelector('.cursor'), estado: window.__pointer?.reason ?? (window.__pointer?.active ? 'activo' : 'sin cargar') }));
  await ctx.close();
}
await b.close();
writeFileSync(join(F1, 'motion/results.json'), JSON.stringify(res, null, 2) + '\n');
console.log(JSON.stringify(res, null, 2));
