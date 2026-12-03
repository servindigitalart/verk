// F1.1 · el H1 no depende de la fuente: Instrument Sans llega con 1.5 s de retraso; se mide el CLS y se captura antes del swap.
import { createRequire } from 'node:module'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { writeFileSync } from 'node:fs';
const F1 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F1, '../../package.json'))('playwright');
const b = await chromium.launch({ channel: 'chrome' }); const res = {};
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  await p.route('**/*instrument-sans*.woff2', async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); await r.continue(); });
  await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto('http://127.0.0.1:4400/lab/f1/hero/?v=a', { waitUntil: 'commit' });
  await p.waitForSelector('h1'); await p.waitForTimeout(400);
  // CDP directo: page.screenshot() espera a document.fonts y capturaría después del swap
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(F1, `shots/hero/fuente-retrasada-antes-del-swap-${w}.png`), Buffer.from(data, 'base64'));
  const before = await p.evaluate(() => ({ estadoFuente: [...document.fonts].find((f) => f.family.includes('Instrument Sans'))?.status, h1Visible: getComputedStyle(document.querySelector('h1')).opacity === '1', h1Alto: Math.round(document.querySelector('h1').getBoundingClientRect().height) }));
  await p.waitForTimeout(2200);
  res[w] = { ...before, h1AltoTrasSwap: await p.evaluate(() => Math.round(document.querySelector('h1').getBoundingClientRect().height)), cls: +(await p.evaluate(() => window.__cls)).toFixed(4) };
}
await b.close(); writeFileSync(join(F1, 'hero/font-delay.json'), JSON.stringify(res, null, 2) + '\n'); console.log(res);
