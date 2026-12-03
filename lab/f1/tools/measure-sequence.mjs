// F1.4 · coste real de las transiciones: traza de Chrome (Paint, Layout, frames) durante un scroll automático idéntico.
// Uso: node lab/f1/tools/measure-sequence.mjs → lab/f1/sequence/results.json
import { createRequire } from 'node:module'; import { writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { tmpdir } from 'node:os';
const F1 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F1, '../../package.json'))('playwright');
const b = await chromium.launch({ channel: 'chrome' });
const res = { metodo: 'scroll programático de arriba abajo en 6 s (mismo recorrido en todas), traza devtools.timeline', datos: {} };
const profiles = { 'desktop-1440': { viewport: { width: 1440, height: 900 }, cpu: 1 }, 'mobile-390 · CPU ×4': { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, cpu: 4 } };
for (const [pn, prof] of Object.entries(profiles)) for (const sweep of ['cut', 'clip', 'transform']) {
  const ctx = await b.newContext(prof); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
  await p.goto(`http://127.0.0.1:4400/lab/f1/sequence/?sweep=${sweep}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  const file = join(tmpdir(), `verk-seq-${Date.now()}.json`);
  await b.startTracing(p, { path: file, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline.frame'] });
  const frames = await p.evaluate(() => new Promise((done) => {
    const H = document.documentElement.scrollHeight - innerHeight, T = 6000, t0 = performance.now(), d = []; let last = 0;
    const f = (t) => { if (last) d.push(t - last); last = t; const k = Math.min(1, (t - t0) / T); scrollTo(0, H * k); k < 1 ? requestAnimationFrame(f) : done(d); };
    requestAnimationFrame(f);
  }));
  await b.stopTracing();
  const ev = JSON.parse(readFileSync(file, 'utf8')).traceEvents; rmSync(file);
  const dur = (n) => ev.filter((e) => e.name === n && e.ph === 'X').reduce((s, e) => s + e.dur / 1000, 0);
  const paints = ev.filter((e) => e.name === 'Paint');
  const area = paints.reduce((s, e) => { const c = e.args?.data?.clip; return c ? s + Math.abs((c[2] - c[0]) * (c[5] - c[1])) : s; }, 0);
  const s = [...frames].sort((x, y) => x - y);
  res.datos[`${pn} · ${sweep}`] = {
    frames: frames.length, intervalo_ms: { media: +(frames.reduce((x, y) => x + y, 0) / frames.length).toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), max: +s[s.length - 1].toFixed(1) },
    framesLentos_mas33ms: frames.filter((x) => x > 33.4).length,
    paint: { eventos: paints.length, ms: +dur('Paint').toFixed(1), areaMpx: +(area / 1e6).toFixed(1) },
    layout_ms: +dur('Layout').toFixed(1), recalcEstilo_ms: +dur('UpdateLayoutTree').toFixed(1),
  };
  await ctx.close();
}
await b.close();
writeFileSync(join(F1, 'sequence/results.json'), JSON.stringify(res, null, 2) + '\n');
console.log(JSON.stringify(res, null, 1));
