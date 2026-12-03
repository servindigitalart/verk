// F1 · axe (WCAG 2.2 AA), scroll horizontal a 390/1024 y elemento LCP del hero. → lab/f1/check.json
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F1 = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(F1, '../../package.json'));
const { chromium } = req('playwright'); const { default: AxeBuilder } = req('@axe-core/playwright');
const B = 'http://127.0.0.1:4400/lab/f1';
const pages = ['/hero/', '/sculpture/?r=three&force=1', '/motion/', '/sequence/?sweep=cut', '/systems/'];
const b = await chromium.launch({ channel: 'chrome' });
const out = { axe: {}, scrollX: {}, lcp: {} };
for (const u of pages) {
  for (const w of [390, 1024]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 844 } }); const p = await ctx.newPage();
    await p.goto(B + u, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);
    out.scrollX[`${u} @${w}`] = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (w === 1024) {
      const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('.lab-notes').analyze();
      out.axe[u] = r.violations.map((v) => ({ id: v.id, impacto: v.impact, nodos: v.nodes.length, ejemplo: v.nodes[0]?.target.join(' ') }));
    }
    await ctx.close();
  }
}
// LCP del hero en móvil, con y sin el póster
for (const [n, u] of [['hero (póster AVIF)', '/hero/'], ['hero sin JS', '/hero/']]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, javaScriptEnabled: n !== 'hero sin JS' });
  const p = await ctx.newPage();
  await p.addInitScript(() => { window.__lcp = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), el: e.element?.tagName + (e.element?.className ? '.' + e.element.className : ''), size: e.size }); }).observe({ type: 'largest-contentful-paint', buffered: true }); });
  await p.goto(B + u, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  const h1 = await p.evaluate(() => { const h = document.querySelector('h1'), cs = getComputedStyle(h); return { opacity: cs.opacity, animacion: cs.animationName, clip: cs.clipPath, visibility: cs.visibility }; });
  out.lcp[n] = { entradas: n === 'hero sin JS' ? '(sin JS no hay observador)' : await p.evaluate(() => window.__lcp), h1 };
  await ctx.close();
}
await b.close();
writeFileSync(join(F1, 'check.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out, null, 1));
