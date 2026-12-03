// F3.3 · sincronización y parpadeo del header con los cuatro indicadores. Requiere `npm run lab`.
// Uso: node lab/f3-generative-experience/tools/measure-header.mjs → header/header-results.json
// Página integrada sin WebGL (?nofield). En cada frame (rAF, antes de pintar):
//   color      ¿el color pintado en el centro de la píldora (y del CTA) es el de la superficie real bajo ella?
//   indicador  ¿el link activo (aria-current, del que derivan los cuatro indicadores) es el de la sección real?
//   parpadeo   cambios de variante frente a cambios reales de superficie (más cambios que reales = parpadeo)
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F3, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f3-generative-experience/page/?nofield';
const PROFILES = { escritorio: { viewport: { width: 1440, height: 900 }, cpu: 1 }, 'móvil · CPU ×4': { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, cpu: 4 } };
const SAMPLER = () => {
  const EXP = { cream: ['rgb(15, 15, 15)', 'rgb(191, 234, 0)'], 'cream-warm': ['rgb(107, 106, 244)', 'rgb(15, 15, 15)'], violet: ['rgb(240, 238, 233)', 'rgb(15, 15, 15)'], ink: ['rgb(240, 238, 233)', 'rgb(191, 234, 0)'], lime: ['rgb(15, 15, 15)', 'rgb(240, 238, 233)'] };
  const SEC = { top: 0, servicios: 1, metodo: 2, sistemas: 3, contacto: 4 };
  window.__rec = []; window.__on = false;
  const tick = (t) => { requestAnimationFrame(tick); if (!window.__on) return;
    const header = document.querySelector('[data-nav-root]'), pill = header.querySelector('[data-pill]'), pr = pill.getBoundingClientRect(), y = pr.top + pr.height / 2;
    if (header.classList.contains('is-hidden') || pr.bottom < 0) return;
    const sec = document.elementsFromPoint(pr.left + pr.width / 2, Math.max(0, y)).find((n) => !header.contains(n))?.closest('[data-surface]'); if (!sec) return;
    const clone = pill.querySelector('.pill-clone.on'); let layer = pill;
    if (clone && pr.height / 2 >= (parseFloat(clone.style.getPropertyValue('--cut')) || 0)) layer = clone;
    const cs = getComputedStyle(layer), cta = getComputedStyle(layer.querySelector('.nav-cta'));
    const surf = sec.dataset.surface, k = SEC[sec.id] ?? 4;
    const links = [...pill.querySelectorAll(':scope > .nav-links a')], act = links.findIndex((a) => a.getAttribute('aria-current') === 'true');
    window.__rec.push({ t, surf, v: layer.dataset.v, ok: cs.backgroundColor === EXP[surf][0] && (cta.display === 'none' || cta.backgroundColor === EXP[surf][1]), ind: act === k - 1 });
  };
  requestAnimationFrame(tick);
};
const RUN = {
  lento: (px) => `new Promise((res) => { const max = document.documentElement.scrollHeight - innerHeight; let d = 1; window.__on = true; const f = () => { scrollBy(0, ${px} * d); if (d > 0 && scrollY >= max - 1) d = -1; else if (d < 0 && scrollY <= 0) return res(); requestAnimationFrame(f); }; requestAnimationFrame(f); })`,
};
const scen = {
  'scroll lento': RUN.lento(8), 'scroll rápido': RUN.lento(140),
  'saltos': `new Promise((res) => { const max = document.documentElement.scrollHeight - innerHeight; let s = 7, n = 0; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); window.__on = true; const f = () => { scrollTo(0, Math.round(rnd() * max)); if (++n >= 26) return setTimeout(res, 400); setTimeout(f, 150); }; f(); })`,
  'cambios de dirección': `new Promise((res) => { const max = document.documentElement.scrollHeight - innerHeight; let t = 0; window.__on = true; const f = () => { t++; scrollTo(0, Math.max(0, (t * 9) % max + Math.sin(t / 7) * 300)); if (t > 700) return res(); requestAnimationFrame(f); }; requestAnimationFrame(f); })`,
  'cruces bajo la píldora': `new Promise((res) => { const pill = document.querySelector('[data-pill]'), top = document.querySelector('[data-nav-root]').offsetTop + pill.offsetTop, h = pill.offsetHeight; const edges = [...document.querySelectorAll('main > [data-surface]')].slice(1).map((s) => s.getBoundingClientRect().top + scrollY).reverse(); let i = 0, y = null; window.__on = true; const f = () => { if (i >= edges.length) return res(); const e = edges[i]; if (y == null) y = e - top + 24; scrollTo(0, y); y -= 1; if (y < e - top - h - 24) { i++; y = null; } requestAnimationFrame(f); }; requestAnimationFrame(f); })`,
};
const stat = (rec) => {
  let worst = 0, start = null, flips = 0, real = 0;
  for (let i = 0; i < rec.length; i++) {
    if (i) { if (rec[i].v !== rec[i - 1].v) flips++; if (rec[i].surf !== rec[i - 1].surf) real++; }
    const bad = !rec[i].ok || !rec[i].ind;
    if (bad && start == null) start = rec[i].t;
    if (!bad && start != null) { worst = Math.max(worst, rec[i].t - start); start = null; }
  }
  return { frames: rec.length, mal_color: rec.filter((r) => !r.ok).length, mal_indicador: rec.filter((r) => !r.ind).length, peor_racha_ms: Math.round(worst), cambios: flips, reales: real };
};
const b = await chromium.launch({ channel: 'chrome' });
const out = { fecha: new Date().toISOString(), metodo: 'Página integrada sin WebGL (?nofield). Muestreo en cada rAF: color pintado en el centro de la píldora y CTA (incl. clon del wipe) frente a la superficie real (elementsFromPoint), y link activo frente a la sección real. Racha = del primer frame erróneo al siguiente correcto. Frames con la píldora oculta (móvil, al bajar) excluidos.', resultados: {} };
for (const [pn, prof] of Object.entries(PROFILES)) for (const ind of ['route', 'mark', 'coords', 'route-mark']) {
  const res = (out.resultados[`${pn} · ${ind}`] = {});
  for (const [sn, js] of Object.entries(scen)) {
    const ctx = await b.newContext(prof); const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
    await p.addInitScript(SAMPLER);
    await p.goto(`${B}&ind=${ind}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
    await p.evaluate(js);
    res[sn] = stat(await p.evaluate(() => window.__rec));
    await ctx.close();
  }
  console.log(`${pn} · ${ind}`, JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, v]) => [k, `c${v.mal_color} i${v.mal_indicador}/${v.frames} ${v.peor_racha_ms}ms ${v.cambios}/${v.reales}`]))));
}
await b.close();
writeFileSync(join(F3, 'header/header-results.json'), JSON.stringify(out, null, 2) + '\n');
