// F3 · axe (WCAG 2.2 AA), scroll horizontal a 390/1024 y LCP del hero → check.json. Requiere `npm run lab`.
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(F3, '../../package.json'));
const { chromium } = req('playwright'); const { default: AxeBuilder } = req('@axe-core/playwright');
const B = 'http://127.0.0.1:4400/lab/f3-generative-experience';
const pages = ['/', '/hero/?v=liquid', '/hero/?v=fluid', '/hero/?v=reaction', '/compare/', '/header/', '/portfolio/?p=index', '/portfolio/?p=collection', '/page/?v=liquid&ind=route', '/page/?v=fluid&ind=mark&p=collection', '/page/?v=reaction&ind=coords', '/page/?ind=route-mark'];
const b = await chromium.launch({ channel: 'chrome' });
const out = { axe: {}, scrollX: {}, lcp: {} };
for (const u of pages) for (const w of [390, 1024]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 844 } }); const p = await ctx.newPage();
  const r = await p.goto(B + u, { waitUntil: 'networkidle' }).catch(() => null); if (!r || !r.ok()) { out.scrollX[`${u} @${w}`] = 'no existe'; await ctx.close(); continue; }
  await p.waitForTimeout(1200);
  out.scrollX[`${u} @${w}`] = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (w === 1024) {
    const a = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).exclude('.font-warning').exclude('iframe').exclude('.lab-notes').analyze();
    out.axe[u] = a.violations.map((v) => ({ id: v.id, impacto: v.impact, nodos: v.nodes.length, ejemplo: v.nodes[0]?.target.join(' ') }));
  }
  await ctx.close();
}
for (const v of ['liquid', 'fluid', 'reaction']) for (const js of [true, false]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, javaScriptEnabled: js }); const p = await ctx.newPage();
  await p.addInitScript(() => { window.__lcp = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp.push({ t: Math.round(e.startTime), el: e.element?.tagName + (e.element?.className ? '.' + e.element.className : '') }); }).observe({ type: 'largest-contentful-paint', buffered: true }); });
  await p.goto(`${B}/hero/?v=${v}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(900);
  const h1 = await p.evaluate(() => { const cs = getComputedStyle(document.querySelector('h1')); return { opacity: cs.opacity, visibility: cs.visibility }; });
  out.lcp[`${v}${js ? '' : ' · sin JS'}`] = { entradas: js ? await p.evaluate(() => window.__lcp) : '(sin JS no hay observador)', h1, marcaVisible: await p.evaluate(() => getComputedStyle(document.querySelector('.mark path')).opacity) };
  await ctx.close();
}
await b.close();
writeFileSync(join(F3, 'check.json'), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify(out.axe), '\n', JSON.stringify(out.scrollX), '\n', JSON.stringify(out.lcp));
