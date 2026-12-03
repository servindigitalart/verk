// F1.4 · soporte real de scroll-driven y fallback en WebKit y Firefox (builds de Playwright ya en caché; no se instala nada)
import { createRequire } from 'node:module'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { writeFileSync } from 'node:fs';
const F1 = join(dirname(fileURLToPath(import.meta.url)), '..');
const pw = createRequire(join(F1, '../../package.json'))('playwright');
const res = {};
for (const name of ['webkit', 'firefox', 'chromium']) {
  try {
    const b = await pw[name].launch(name === 'chromium' ? { channel: 'chrome' } : {});
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto('http://127.0.0.1:4400/lab/f1/sequence/', { waitUntil: 'networkidle' });
    await p.evaluate(() => scrollTo(0, document.querySelector('.services').offsetTop - innerHeight * 0.5)); await p.waitForTimeout(600);
    await p.screenshot({ path: join(F1, `shots/sequence/motor-${name}-1440.png`) });
    res[name] = { version: b.version(), ...(await p.evaluate(() => ({
      animationTimeline: CSS.supports('animation-timeline: view()'),
      serviciosVisible: getComputedStyle(document.querySelector('.services')).clipPath,
      requestIdleCallback: 'requestIdleCallback' in window,
      webgl2: !!document.createElement('canvas').getContext('webgl2'),
    }))) };
    await b.close();
  } catch (e) { res[name] = { error: e.message.split('\n')[0] }; }
}
writeFileSync(join(F1, 'sequence/engines.json'), JSON.stringify(res, null, 2) + '\n'); console.log(JSON.stringify(res, null, 2));
