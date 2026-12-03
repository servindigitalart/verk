// F2 · traza de los callbacks de IntersectionObserver (io-band) durante saltos de scroll: muestra que llegan un frame después.
// Uso: node lab/f2-exploration/tools/trace-io.mjs  (requiere npm run lab)
import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright');
const b = await chromium.launch({ channel: 'chrome' });
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await p.addInitScript(() => {
  const O = window.IntersectionObserver;
  window.__log = [];
  window.IntersectionObserver = class extends O { constructor(cb, o) { super((es, ob) => { window.__log.push({ t: Math.round(performance.now()), y: scrollY, es: es.map((e) => `${e.target.id || e.target.className.split(' ')[0]}:${e.isIntersecting ? 'IN' : 'out'}`).join(' ') }); cb(es, ob); }, o); } };
});
await p.goto('http://127.0.0.1:4400/lab/f2-exploration/page/?h=io-band', { waitUntil: 'networkidle' });
await p.waitForTimeout(1000);
const jumps = await p.evaluate(() => new Promise((res) => { const max = document.documentElement.scrollHeight - innerHeight; let s = 7, n = 0, out = []; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); const f = () => { const y = Math.round(rnd() * max); scrollTo(0, y); out.push({ t: Math.round(performance.now()), y, v: document.querySelector('[data-pill]').dataset.v }); if (++n >= 24) return setTimeout(() => res(out), 400); setTimeout(f, 140); }; f(); }));
const log = await p.evaluate(() => window.__log);
const tops = await p.evaluate(() => [...document.querySelectorAll('[data-surface]')].map((s) => `${s.id || 'footer'}@${s.offsetTop}`).join(' '));
console.log(tops);
for (const j of jumps) { console.log('JUMP', j.t, 'y=' + j.y, 'variante antes:', j.v); for (const l of log.filter((l) => l.t >= j.t && l.t < j.t + 140)) console.log('   IO', l.t, 'y=' + l.y, l.es); }
await b.close();
