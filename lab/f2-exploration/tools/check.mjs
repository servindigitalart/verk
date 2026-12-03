// F2 · axe (WCAG 2.2 AA), scroll horizontal a 390/1024 y elemento LCP del hero → check.json. Requiere `npm run lab`.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F2 = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(F2, '../../package.json'));
const { chromium } = req('playwright'); const { default: AxeBuilder } = req('@axe-core/playwright');
const B = 'http://127.0.0.1:4400/lab/f2-exploration';
const pages = ['/hero/?v=a&d=1', '/hero/?v=a&d=2', '/hero/?v=a&d=3', '/hero/?v=d&d=0', '/field/?d=1', '/field/?d=2', '/field/?d=3', '/page/?t=cut', '/page/?t=reveal&fx=wipe'];
const b = await chromium.launch({ channel: 'chrome' });
const out = { axe: {}, scrollX: {}, lcp: {} };
for (const u of pages) for (const w of [390, 1024]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 844 } }); const p = await ctx.newPage();
  await p.goto(B + u, { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  out.scrollX[`${u} @${w}`] = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (w === 1024) {
    // en ?t=reveal se fuerza el estado final para auditar el contenido completo
    await p.evaluate(() => document.querySelectorAll('.rv').forEach((n) => n.classList.add('in'))); await p.waitForTimeout(800);
    const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('.lab-notes').exclude('.font-warning').analyze();
    out.axe[u] = r.violations.map((v) => ({ id: v.id, impacto: v.impact, nodos: v.nodes.length, ejemplo: v.nodes[0]?.target.join(' ') }));
  }
  await ctx.close();
}
for (const [n, u, js] of [['hero d1 (campo)', '/hero/?v=a&d=1', true], ['hero d2 (campo)', '/hero/?v=a&d=2', true], ['hero sin JS', '/hero/?v=a', false]]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, javaScriptEnabled: js }); const p = await ctx.newPage();
  await p.addInitScript(() => { window.__lcp = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), el: e.element?.tagName + (e.element?.className ? '.' + e.element.className : '') }); }).observe({ type: 'largest-contentful-paint', buffered: true }); });
  await p.goto(B + u, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  const h1 = await p.evaluate(() => { const cs = getComputedStyle(document.querySelector('h1')); return { opacity: cs.opacity, visibility: cs.visibility, animacion: cs.animationName }; });
  out.lcp[n] = { entradas: js ? await p.evaluate(() => window.__lcp) : '(sin JS no hay observador)', h1 };
  await ctx.close();
}
await b.close();
writeFileSync(join(F2, 'check.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out, null, 1));
