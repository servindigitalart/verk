// F1.2 · mediciones de la escultura. Requiere `npm run lab` (http://127.0.0.1:4400).
// Uso: node lab/f1/tools/measure-sculpture.mjs  → lab/f1/sculpture/results.json + diffs en lab/f1/shots/sculpture/
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const F1 = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(F1, '../../package.json'));
const { chromium } = req('playwright'); const sharp = req('sharp');
const BASE = 'http://127.0.0.1:4400/lab/f1';
const SHOTS = join(F1, 'shots/sculpture'); mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const results = { date: new Date().toISOString(), gpu: null, fidelity: {}, perf: {} };

const waitLive = (p) => p.waitForFunction(() => window.__sculpt && (window.__sculpt.t.firstFrame || window.__sculpt.reason), null, { timeout: 20000 });
const mask = async (buf, size) => {
  let img = sharp(buf).removeAlpha(); if (size) img = img.resize(size.w, size.h, { fit: 'fill' }); // misma rejilla de píxeles
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const m = new Uint8Array(info.width * info.height);
  for (let i = 0; i < m.length; i++) m[i] = (data[i * 3] + data[i * 3 + 1] + data[i * 3 + 2]) / 3 < 128 ? 1 : 0;
  return { m, w: info.width, h: info.height };
};

// ── 1. Fidelidad: vista frontal ortográfica plana frente al SVG oficial, a 567×739 px ──
{
  const ctx = await browser.newContext({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/tools/fidelity.html`); await p.waitForLoadState('networkidle');
  const ref = await mask(await p.locator('#ref').screenshot());
  for (const r of ['three', 'webgl2']) for (const bevel of [null, 0]) {
    await p.goto(`${BASE}/sculpture/?r=${r}&view=front&flat=1&force=1${bevel === 0 ? '&bevel=0' : ''}`);
    await p.addStyleTag({ content: '.frame{width:567px!important}.cota,.readout,.bar{display:none!important}' });
    await waitLive(p); await p.waitForTimeout(500);
    const got = await mask(await p.locator('.sculpture-canvas').screenshot(), ref);
    let inter = 0, uni = 0, onlyR = 0, onlyS = 0, area = 0;
    const diff = Buffer.alloc(ref.w * ref.h * 3, 240);
    for (let i = 0; i < ref.m.length; i++) {
      const a = got.m[i], b = ref.m[i]; area += b;
      if (a && b) { inter++; diff.fill(15, i * 3, i * 3 + 3); }
      if (a || b) uni++;
      if (a && !b) { onlyR++; diff[i * 3] = 220; diff[i * 3 + 1] = 40; diff[i * 3 + 2] = 40; }
      if (b && !a) { onlyS++; diff[i * 3] = 40; diff[i * 3 + 1] = 90; diff[i * 3 + 2] = 220; }
    }
    const key = `${r}${bevel === 0 ? ' · sin bisel' : ' · bisel 0.03'}`;
    results.fidelity[key] = { size: `${got.w}×${got.h}`, iou: +(inter / uni).toFixed(4), soloRender_px: onlyR, soloSVG_px: onlyS, xorSobreArea: +((onlyR + onlyS) / area * 100).toFixed(2) + ' %' };
    await sharp(diff, { raw: { width: ref.w, height: ref.h, channels: 3 } }).png().toFile(join(SHOTS, `fidelity-${r}${bevel === 0 ? '-nobevel' : ''}.png`));
  }
  await ctx.close();
}

// ── 2. Rendimiento ──
const profiles = {
  'desktop-1440 · DPR 2': { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, cpu: 1 },
  'mobile-390 · DPR 3 (cap 1.5) · CPU ×4': { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, cpu: 4 },
};
for (const [pname, prof] of Object.entries(profiles)) for (const r of ['three', 'webgl2']) {
  const ctx = await browser.newContext({ viewport: prof.viewport, deviceScaleFactor: prof.deviceScaleFactor, isMobile: prof.isMobile, hasTouch: prof.hasTouch });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
  await p.addInitScript(() => {
    window.__long = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push({ start: e.startTime, dur: e.duration }); }).observe({ type: 'longtask', buffered: true });
  });
  await p.goto(`${BASE}/sculpture/?r=${r}&force=1&perf=1`, { waitUntil: 'load' });
  await waitLive(p); await p.waitForTimeout(800);
  if (!results.gpu) results.gpu = await p.evaluate(() => { const gl = window.__sculpt.ctl.gl; const e = gl.getExtension('WEBGL_debug_renderer_info'); return gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER); });
  // temporizador de GPU (EXT_disjoint_timer_query_webgl2) solo durante la medición
  await p.evaluate(() => {
    const c = window.__sculpt.ctl, gl = c.gl, ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const pend = [], out = (window.__gpu = []); window.__raf = []; c.state.timing.length = 0;
    if (ext) c.state.gpu = {
      begin() { const q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); pend.push(q); },
      end() {
        gl.endQuery(ext.TIME_ELAPSED_EXT);
        while (pend.length > 1 && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)) {
          const q = pend.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) out.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q);
        }
      },
    };
    let last = 0; const tick = (t) => { if (last) window.__raf.push(t - last); last = t; if (!window.__stop) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  });
  const box = await p.locator('[data-sculpture]').boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  if (prof.hasTouch) { for (let i = 0; i < 6; i++) { await p.touchscreen.tap(cx + (i % 3 - 1) * box.width * 0.25, cy); await p.waitForTimeout(500); } }
  else for (let i = 0; i < 300; i++) { const a = i / 20; await p.mouse.move(cx + Math.cos(a) * box.width * 0.35, cy + Math.sin(a) * box.height * 0.35); await p.waitForTimeout(16); }
  await p.mouse.wheel(0, 600); await p.waitForTimeout(800); await p.mouse.wheel(0, -600); await p.waitForTimeout(800);
  const m = await p.evaluate(() => { window.__stop = true; return { raf: window.__raf, cpu: window.__sculpt.ctl.state.timing.slice(), gpu: window.__gpu, t: window.__sculpt.t, long: window.__long }; });
  const stat = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return { n: a.length, media: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2), p95: +s[Math.floor(s.length * 0.95)].toFixed(2), max: +s[s.length - 1].toFixed(2) }; };
  const raf = stat(m.raf);
  results.perf[`${pname} · ${r}`] = {
    carga: { importar_ms: +(m.t.imported - m.t.importStart).toFixed(1), init_hasta_primer_frame_ms: +(m.t.firstFrame - m.t.imported).toFixed(1), tareasLargas: m.long.map((l) => +l.dur.toFixed(0)) },
    intervaloFrame_ms: raf, fps_medio: raf ? +(1000 / raf.media).toFixed(1) : null,
    cpuRender_ms: stat(m.cpu), gpuFrame_ms: stat(m.gpu),
  };
  // reposo: sin entradas, el render bajo demanda debe dejar de pedir frames (criterio 10)
  await p.goto(`${BASE}/sculpture/?r=${r}&force=1`, { waitUntil: 'load' }); await waitLive(p); await p.waitForTimeout(1500);
  const idle = await p.evaluate(async () => { const st = window.__sculpt.ctl.state; st.timing = []; await new Promise((r) => setTimeout(r, 2000)); return st.timing.length; });
  results.perf[`${pname} · ${r}`].framesEnReposo_2s = idle;
  await ctx.close();
}
await browser.close();
writeFileSync(join(F1, 'sculpture/results.json'), JSON.stringify(results, null, 2) + '\n');
console.log(JSON.stringify(results, null, 2));
