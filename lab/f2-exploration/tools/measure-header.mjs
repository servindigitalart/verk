// F2 · prueba del header: compara las 4 arquitecturas con los mismos recorridos. Requiere `npm run lab`.
// Uso: node lab/f2-exploration/tools/measure-header.mjs → page/header-results.json
// En cada frame (rAF, antes de pintar) se registra:
//   verdad   superficie bajo el centro de la píldora, por elementsFromPoint (independiente de los modos)
//   lógica   variante que decidió el código (data-v)
//   pintado  colores calculados de la píldora y del CTA (incluye la transición) frente a los esperados
// Se excluyen los frames con la píldora oculta en móvil (oculta al bajar).
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F2 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F2, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f2-exploration/page/';

const MODES = { 'geo · fade (propuesta)': 'h=geo&fx=fade', 'geo · wipe': 'h=geo&fx=wipe', 'io-mid (producción)': 'h=io-mid', 'io-mid sin retención': 'h=io-mid&hold=0', 'io-band (F1)': 'h=io-band' };
const PROFILES = {
  'escritorio 1440×900': { viewport: { width: 1440, height: 900 }, cpu: 1 },
  'móvil 390×844 · CPU ×4': { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, cpu: 4 },
};

const SAMPLER = () => {
  const GROUP = (v) => (v === 'ink' ? 'claro' : v === 'lime' ? 'lime' : 'oscuro'); // variantes visuales distintas
  const EXP = { oscuro: ['rgb(15, 15, 15)', 'rgb(191, 234, 0)'], claro: ['rgb(240, 238, 233)', 'rgb(191, 234, 0)'], lime: ['rgb(15, 15, 15)', 'rgb(240, 238, 233)'] };
  window.__rec = []; window.__recOn = false;
  const tick = (t) => {
    requestAnimationFrame(tick);
    if (!window.__recOn) return;
    const header = document.querySelector('[data-nav-root]'), pill = header.querySelector('[data-pill]');
    const pr = pill.getBoundingClientRect(), x = pr.left + pr.width / 2, y = pr.top + pr.height / 2;
    const hidden = header.classList.contains('is-hidden') || pr.bottom < 0;
    const under = document.elementsFromPoint(x, Math.max(0, y)).find((n) => !header.contains(n))?.closest('[data-surface]')?.dataset.surface;
    const clone = pill.querySelector('.pill-clone.on');
    let layer = pill;
    if (clone) { const cut = parseFloat(clone.style.getPropertyValue('--cut')) || 0; if (pr.height / 2 >= cut) layer = clone; }
    const cs = getComputedStyle(layer), cta = getComputedStyle(layer.querySelector('.nav-cta'));
    const truth = GROUP(under), logic = GROUP(layer.dataset.v);
    const painted = cs.backgroundColor === EXP[truth][0] && (cta.display === 'none' || cta.backgroundColor === EXP[truth][1]);
    window.__rec.push({ t, y: scrollY, hidden, truth, logic, painted });
  };
  requestAnimationFrame(tick);
};

// Recorridos dentro de la página (deterministas): px por frame, saltos, cambio de alto del viewport
const run = {
  continuo: (p) => p.evaluate(() => new Promise((res) => { const max = document.documentElement.scrollHeight - innerHeight; let dir = 1; window.__recOn = true; const f = () => { scrollBy(0, 24 * dir); if (dir > 0 && scrollY >= max - 1) dir = -1; else if (dir < 0 && scrollY <= 0) return res(); requestAnimationFrame(f); }; requestAnimationFrame(f); })),
  rápido: (p) => p.evaluate(() => new Promise((res) => { const max = document.documentElement.scrollHeight - innerHeight; let dir = 1; window.__recOn = true; const f = () => { scrollBy(0, 140 * dir); if (dir > 0 && scrollY >= max - 1) dir = -1; else if (dir < 0 && scrollY <= 0) return res(); requestAnimationFrame(f); }; requestAnimationFrame(f); })),
  saltos: (p) => p.evaluate(() => new Promise((res) => { const max = document.documentElement.scrollHeight - innerHeight; let s = 7, n = 0; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); window.__recOn = true; const f = () => { scrollTo(0, Math.round(rnd() * max)); if (++n >= 24) return setTimeout(res, 400); setTimeout(f, 140); }; f(); })),
  rueda: async (p) => { await p.evaluate(() => (window.__recOn = true)); const h = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < h; y += 400) { await p.mouse.wheel(0, 400); await p.waitForTimeout(30); } await p.waitForTimeout(500); },
};

const stat = (rec) => {
  // racha = desde el primer frame mal pintado hasta el siguiente frame bien pintado (no cuenta la duración de un frame largo aislado de forma distinta)
  const r = rec.filter((x) => !x.hidden && x.truth);
  let worst = 0, start = null, flipsL = 0, flipsT = 0, sample = null;
  for (let i = 0; i < r.length; i++) {
    if (i) { if (r[i].logic !== r[i - 1].logic) flipsL++; if (r[i].truth !== r[i - 1].truth) flipsT++; }
    if (!r[i].painted && start == null) start = i;
    if (r[i].painted && start != null) {
      const d = r[i].t - r[start].t;
      if (d > worst) { worst = d; sample = { y: Math.round(r[start].y), verdad: r[start].truth, logica: r[start].logic, frames: i - start }; }
      start = null;
    }
  }
  if (start != null) { const d = r[r.length - 1].t - r[start].t + 16.7; if (d > worst) { worst = d; sample = { y: Math.round(r[start].y), verdad: r[start].truth, logica: r[start].logic, frames: r.length - start, hasta_el_final: true }; } }
  return { frames: r.length, frames_mal_logica: r.filter((x) => x.logic !== x.truth).length, frames_mal_pintado: r.filter((x) => !x.painted).length, peor_racha_ms: Math.round(worst), peor_racha: sample, cambios_variante: flipsL, cambios_reales: flipsT };
};

const b = await chromium.launch({ channel: 'chrome' });
const out = { fecha: new Date().toISOString(), metodo: 'ver cabecera del script', resultados: {} };
for (const [pn, prof] of Object.entries(PROFILES)) for (const [mn, mq] of Object.entries(MODES)) {
  const res = (out.resultados[`${pn} · ${mn}`] = {});
  const scenarios = [...Object.keys(run), 'sección de 40 px', 'cambio de alto (barra del navegador)', 'carga en #sistemas'];
  for (const sc of scenarios) {
    if (sc === 'rueda' && prof.isMobile) continue;
    const ctx = await b.newContext(prof); const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
    await p.addInitScript(SAMPLER);
    const url = `${B}?${mq}${sc === 'sección de 40 px' ? '&short=1' : ''}${sc === 'carga en #sistemas' ? '#sistemas' : ''}`;
    await p.goto(url, { waitUntil: 'networkidle' });
    if (sc === 'carga en #sistemas') { await p.evaluate(() => (window.__recOn = true)); await p.waitForTimeout(1200); }
    else {
      // como un usuario: empieza a desplazarse 1 s después de cargar (dentro de la retención de 5.8 s de producción)
      await p.waitForTimeout(1000);
      if (sc === 'sección de 40 px') await run.continuo(p);
      else if (sc === 'cambio de alto (barra del navegador)') {
        await p.evaluate(() => { const s = document.querySelector('#metodo'); scrollTo(0, s.offsetTop - 40); window.__recOn = true; });
        await p.waitForTimeout(300);
        for (const hh of [prof.viewport.height - 120, prof.viewport.height]) { await p.setViewportSize({ width: prof.viewport.width, height: hh }); await p.waitForTimeout(300); }
      } else await run[sc](p);
    }
    res[sc] = stat(await p.evaluate(() => window.__rec));
    await ctx.close();
  }
  console.log(`${pn} · ${mn}`, JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, `L${v.frames_mal_logica} P${v.frames_mal_pintado}/${v.frames} · ${v.peor_racha_ms}ms · flips ${v.cambios_variante}/${v.cambios_reales}`]))));
}
await b.close();
writeFileSync(join(F2, 'page/header-results.json'), JSON.stringify(out, null, 2) + '\n');
