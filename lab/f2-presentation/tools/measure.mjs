// F2 · presentación · rendimiento de las 2 finalistas en el hero aprobado (copia adaptada de lab/f2-exploration/tools/measure-field.mjs).
// Uso: node lab/f2-presentation/tools/measure.mjs → lab/f2-presentation/results.json
// Antes de medir se calienta el proceso de GPU con un contexto WebGL2 vacío: el primer contexto de un Chrome recién
// lanzado cuesta ~0.6 s en esta máquina con cualquier shader (arranque del GPU, no atribuible a la dirección).
import { createRequire } from 'node:module'; import { writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F2 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F2, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f2-presentation';
const PROFILES = {
  'escritorio 1440×900': { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, cpu: 1 },
  'móvil 390×844': { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, cpu: 4 },
};
const stat = (a) => { if (!a?.length) return null; const s = [...a].sort((x, y) => x - y); return { n: a.length, media: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), p95: +s[Math.floor(s.length * .95)].toFixed(2), max: +s[s.length - 1].toFixed(2) }; };
const b = await chromium.launch({ channel: 'chrome' });
const out = { fecha: new Date().toISOString(), gpu: null, chunks: JSON.parse(readFileSync(join(F2, 'sizes.json'), 'utf8')), nota: 'DPR con tope 1.5; móvil = este Mac con CPU ×4, no un teléfono', arranqueEnFrio: {}, perf: {} };

// arranque en frío: primer contexto del proceso
{ const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(`${B}/hero/?d=1`, { waitUntil: 'networkidle' }); await p.waitForFunction(() => window.__field?.t.firstFrame);
  out.arranqueEnFrio = await p.evaluate(() => ({ primerFrame_ms: Math.round(window.__field.t.firstFrame - window.__field.t.start), nota: 'primer contexto WebGL de un Chrome recién lanzado' })); await p.close(); }

for (const [pn, prof] of Object.entries(PROFILES)) for (const d of [1, 3]) {
  const ctx = await b.newContext(prof); const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
  await p.addInitScript(() => { window.__long = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true }); });
  await p.goto(`${B}/hero/?d=${d}`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__field?.t.firstFrame || window.__field?.reason, null, { timeout: 20000 });
  await p.waitForTimeout(600);
  if (!out.gpu) out.gpu = await p.evaluate(() => { const gl = window.__field.gl, e = gl.getExtension('WEBGL_debug_renderer_info'); return gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER); });
  await p.evaluate(() => {
    const gl = window.__field.gl, ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), st = window.__field.state, pend = [];
    window.__gpu = []; window.__raf = []; st.timing.length = 0;
    if (ext) st.gpu = { begin() { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); pend.push(q); },
      end() { gl.endQuery(ext.TIME_ELAPSED_EXT); while (pend.length > 1 && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)) { const q = pend.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) window.__gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); } } };
    let last = 0; const tick = (t) => { if (last) window.__raf.push(t - last); last = t; if (!window.__stop) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  });
  const vw = prof.viewport.width, vh = prof.viewport.height;
  if (prof.hasTouch) for (let i = 0; i < 6; i++) { await p.touchscreen.tap(vw * (.3 + .1 * i), vh * .55); await p.waitForTimeout(400); }
  else for (let i = 0; i < 240; i++) { const a = i / 18; await p.mouse.move(vw * (.65 + .2 * Math.cos(a)), vh * (.5 + .3 * Math.sin(a))); await p.waitForTimeout(16); }
  await p.mouse.wheel(0, 500); await p.waitForTimeout(700); await p.mouse.wheel(0, -500); await p.waitForTimeout(700);
  const m = await p.evaluate(() => { window.__stop = true; const f = window.__field; return { raf: window.__raf, cpu: f.state.timing.slice(), gpu: window.__gpu, t: f.t, long: window.__long, scale: f.state.scale }; });
  // reposo: fuera de pantalla y en pausa no debe pedir frames
  const idle = await p.evaluate(async () => {
    const f = window.__field.state, count = async () => { const a = f.frames; await new Promise((r) => setTimeout(r, 1500)); return f.frames - a; };
    scrollTo(0, document.documentElement.scrollHeight); await new Promise((r) => setTimeout(r, 300)); const fuera = await count();
    scrollTo(0, 0); await new Promise((r) => setTimeout(r, 300));
    document.querySelector('.field-pause').click(); await new Promise((r) => setTimeout(r, 100)); const pausa = await count();
    return { framesFueraDePantalla_1500ms: fuera, framesEnPausa_1500ms: pausa };
  });
  const raf = stat(m.raf);
  out.perf[`${pn} · D${d}`] = {
    primerFrame_ms: Math.round(m.t.firstFrame - m.t.start), sdf_ms: m.t.sdf, tareasLargas_ms: m.long,
    intervaloFrame_ms: raf, fps_medio: raf ? +(1000 / raf.media).toFixed(1) : null,
    cpuFrame_ms: stat(m.cpu), gpuFrame_ms: stat(m.gpu), escalaFinal: m.scale, ...idle,
  };
  console.log(`${pn} · D${d}`, JSON.stringify(out.perf[`${pn} · D${d}`]));
  await ctx.close();
}
// reduced-motion: un solo frame
{ const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  for (const d of [1, 3]) { await p.goto(`${B}/hero/?d=${d}`, { waitUntil: 'networkidle' }); await p.mouse.move(700, 400, { steps: 5 }); await p.waitForTimeout(1200); out.perf[`reduced-motion · D${d}`] = { frames: await p.evaluate(() => window.__field.state.frames) }; }
  await ctx.close(); }
await b.close();
writeFileSync(join(F2, 'results.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({ gpu: out.gpu, frio: out.arranqueEnFrio, rm: Object.fromEntries(Object.entries(out.perf).filter(([k]) => k.startsWith('reduced'))) }));
