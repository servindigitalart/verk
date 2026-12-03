// F3.1 · rendimiento de las tres variantes. Requiere `npm run lab`. Uso: node lab/f3-generative-experience/tools/measure.mjs → results.json
// Por variante y perfil: inicio (módulo → primer frame), FPS (rAF), GPU por frame (EXT_disjoint_timer_query_webgl2),
// CPU por frame (JS del frame), memoria de buffers (texturas y targets), escala adaptativa final, frames con la escena fuera
// del viewport y en pausa (deben ser 0), y recuperación tras perder el contexto (WEBGL_lose_context → primer frame).
// El GPU se calienta antes (el primer contexto de un Chrome recién lanzado cuesta ~0.6 s con cualquier shader, F2).
import { createRequire } from 'node:module'; import { writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F3, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f3-generative-experience/hero/';
const sizes = JSON.parse(readFileSync(join(F3, 'sizes.json'), 'utf8')).chunks;
const PROFILES = {
  'escritorio 1440 · DPR 1': { ctx: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, q: '' },
  'escritorio 1440 · DPR 2 (tope 1.5, por defecto)': { ctx: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }, q: '' },
  'escritorio 1440 · DPR 2 sin tope': { ctx: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }, q: '&dprcap=3' },
  'escritorio 1440 · DPR 3 sin tope': { ctx: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 }, q: '&dprcap=3' },
  'móvil 390 · DPR 3 (tope 1.5) · CPU ×4': { ctx: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, q: '', cpu: 4 },
};
const stat = (a) => { if (!a?.length) return null; const s = [...a].sort((x, y) => x - y); return { media: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), p95: +s[Math.floor(s.length * .95)].toFixed(2), max: +s[s.length - 1].toFixed(2) }; };
const b = await chromium.launch({ channel: 'chrome' });
{ const p = await b.newPage(); await p.goto(`${B}?v=liquid`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500); await p.close(); }   // calentar GPU
const out = { fecha: new Date().toISOString(), gpu: null, metodo: '', perf: {} };
for (const [pn, prof] of Object.entries(PROFILES)) for (const v of ['liquid', 'fluid', 'reaction']) {
  const ctx = await b.newContext(prof.ctx); const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu ?? 1 });
  await p.addInitScript(() => { window.__long = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true }); });
  await p.goto(`${B}?v=${v}${prof.q}`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__f3?.T.firstFrame || window.__f3?.reason, null, { timeout: 30000 });
  await p.waitForTimeout(1800);   // fuera de la fase de crecimiento de la reacción-difusión (1.4 s)
  if (!out.gpu) out.gpu = await p.evaluate(() => { const gl = window.__f3.ctx.gl, e = gl.getExtension('WEBGL_debug_renderer_info'); return gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER); });
  await p.evaluate(() => {
    const a = window.__f3, gl = a.ctx.gl, ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), pend = [];
    window.__gpu = []; window.__raf = []; a.state.timing.length = 0;
    if (ext) a.state.gpu = { begin() { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); pend.push(q); },
      end() { gl.endQuery(ext.TIME_ELAPSED_EXT); while (pend.length > 1 && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)) { const q = pend.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) window.__gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); } } };
    let last = 0; const tick = (t) => { if (last) window.__raf.push(t - last); last = t; if (!window.__stop) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  });
  const vw = prof.ctx.viewport.width, vh = prof.ctx.viewport.height;
  if (prof.ctx.hasTouch) { for (let i = 0; i < 6; i++) { await p.touchscreen.tap(vw * (.3 + .1 * i), vh * .55); await p.waitForTimeout(450); } }
  else { for (let i = 0; i < 240; i++) { const a = i / 18; await p.mouse.move(vw * (.65 + .2 * Math.cos(a)), vh * (.5 + .3 * Math.sin(a))); await p.waitForTimeout(16); } await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(900); }
  await p.mouse.wheel(0, 500); await p.waitForTimeout(600); await p.mouse.wheel(0, -500); await p.waitForTimeout(600);
  const m = await p.evaluate(() => { window.__stop = true; const a = window.__f3; return { raf: window.__raf, cpu: a.state.timing.slice(), gpu: window.__gpu, T: a.T, long: window.__long, scale: a.state.scale, mem: a.memory(), res: a.sceneRef.res ?? null, w: a.ctx.canvas.width, h: a.ctx.canvas.height }; });
  // reposo: fuera del viewport y en pausa
  const idle = await p.evaluate(async () => {
    const a = window.__f3, count = async () => { const f = a.state.frames; await new Promise((r) => setTimeout(r, 1500)); return a.state.frames - f; };
    scrollTo(0, document.documentElement.scrollHeight); await new Promise((r) => setTimeout(r, 300)); const fuera = await count();
    scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300)); a.pause(true); await new Promise((r) => setTimeout(r, 100)); const pausa = await count(); a.pause(false);
    return { fuera, pausa };
  });
  // pérdida y restauración del contexto
  const rec = await p.evaluate(async () => {
    const a = window.__f3; a.recovery_ms = null; a.loseContext();
    await new Promise((r) => setTimeout(r, 300)); a.restoreContext();
    const t0 = performance.now(); while (a.recovery_ms == null && performance.now() - t0 < 8000) await new Promise((r) => setTimeout(r, 30));
    return { recovery_ms: a.recovery_ms, reason: a.reason };
  });
  const raf = stat(m.raf);
  out.perf[`${v} · ${pn}`] = {
    gzipKiB: sizes[`dist/${v}.js`]?.gzip, init_ms: Math.round(m.T.firstFrame - m.T.start), sdf_ms: m.T.sdf, compile_ms: Math.round(m.T.compiled),
    fps: raf ? +(1000 / raf.media).toFixed(1) : null, frameIntervalo_ms: raf, gpu_ms: stat(m.gpu), cpu_ms: stat(m.cpu),
    memMB: +(m.mem / 1048576).toFixed(2), lienzo: `${m.w}×${m.h}`, simulacion: m.res, escala: m.scale, tareasLargas_ms: m.long,
    fuera: idle.fuera, pausa: idle.pausa, recuperacion_ms: rec.recovery_ms, errorTrasRecuperar: rec.reason,
  };
  console.log(`${v} · ${pn}`, JSON.stringify({ fps: out.perf[`${v} · ${pn}`].fps, gpu: out.perf[`${v} · ${pn}`].gpu_ms?.media, cpu: out.perf[`${v} · ${pn}`].cpu_ms?.media, mem: out.perf[`${v} · ${pn}`].memMB, escala: m.scale, init: out.perf[`${v} · ${pn}`].init_ms, idle, rec: rec.recovery_ms }));
  await ctx.close();
}
// reduced-motion: frames dibujados en 2 s (debe ser estático: 1–2)
{ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  for (const v of ['liquid', 'fluid', 'reaction']) { await p.goto(`${B}?v=${v}`, { waitUntil: 'networkidle' }); await p.mouse.move(700, 400, { steps: 6 }); await p.waitForTimeout(2000); out.perf[`${v} · reduced-motion`] = { framesEn2s: await p.evaluate(() => window.__f3.state.frames) }; }
  await ctx.close(); }
await b.close();
out.metodo = `Chrome (Playwright, canal del sistema) en este Mac · GPU de WebGL: ${out.gpu}. Interacción: 240 movimientos de cursor en círculo + clic (ráfaga) o 6 taps en móvil, y scroll de 500 px ida y vuelta. GPU por frame con EXT_disjoint_timer_query_webgl2 (incluye simulación + composición). «Móvil» = este Mac con CPU ×4 y DPR 3 emulado, no un teléfono.`;
writeFileSync(join(F3, 'results.json'), JSON.stringify(out, null, 2) + '\n');
