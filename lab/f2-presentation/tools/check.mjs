// F2 · presentación · axe (WCAG 2.2 AA) y scroll horizontal a 390/1024 → check.json. Requiere `npm run lab`.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const P = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(P, '../../package.json'));
const { chromium } = req('playwright'); const { default: AxeBuilder } = req('@axe-core/playwright');
const B = 'http://127.0.0.1:4400/lab/f2-presentation';
const b = await chromium.launch({ channel: 'chrome' });
const out = { axe: {}, scrollX: {}, lcp: {} };
for (const u of ['/', '/hero/?d=1', '/hero/?d=3', '/compare/', '/header/']) for (const w of [390, 1024]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 844 } }); const p = await ctx.newPage();
  await p.goto(B + u, { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  out.scrollX[`${u} @${w}`] = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (w === 1024) {
    const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('.font-warning').exclude('iframe').analyze();
    out.axe[u] = r.violations.map((v) => ({ id: v.id, impacto: v.impact, nodos: v.nodes.length, ejemplo: v.nodes[0]?.target.join(' ') }));
  }
  await ctx.close();
}
for (const d of [1, 3]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true }); const p = await ctx.newPage();
  await p.addInitScript(() => { window.__lcp = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), el: e.element?.tagName + (e.element?.className ? '.' + e.element.className : '') }); }).observe({ type: 'largest-contentful-paint', buffered: true }); });
  await p.goto(`${B}/hero/?d=${d}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  out.lcp[`hero d${d}`] = await p.evaluate(() => window.__lcp);
  await ctx.close();
}
await b.close();
writeFileSync(join(P, 'check.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out));
