// F2 · presentación · graba el mismo recorrido (compare/tour.js) para ambas finalistas → media/*.mp4. Requiere `npm run lab`.
// Captura: screencast de Chrome por CDP (JPEG con su marca de tiempo real). Codificación: el ffmpeg ya instalado en el
// sistema (/usr/local/bin/ffmpeg), H.264 con duración por frame (sin re-muestrear el tiempo). No descarga nada.
// Uso: node lab/f2-presentation/tools/record.mjs
import { createRequire } from 'node:module'; import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const P = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(P, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f2-presentation';
const FFMPEG = '/usr/local/bin/ffmpeg';
const OUT = join(P, 'media'); mkdirSync(OUT, { recursive: true });
const VP = { 1440: { width: 1440, height: 900 }, 390: { width: 390, height: 844 } };
const b = await chromium.launch({ channel: 'chrome' });
{ const p = await b.newPage(); await p.goto(`${B}/hero/?d=1`, { waitUntil: 'networkidle' }); await p.close(); } // calentar el GPU
const log = {};
for (const [d, name] of [[1, 'isolineas'], [3, 'trama']]) for (const w of [1440, 390]) {
  const ctx = await b.newContext({ viewport: VP[w], isMobile: w === 390, hasTouch: w === 390, deviceScaleFactor: w === 390 ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto(`${B}/hero/?d=${d}&tour=1`, { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.__field?.t.firstFrame, null, { timeout: 20000 });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const tmp = join(OUT, `.tmp-${name}-${w}`); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp);
  const frames = [];
  const cdp = await ctx.newCDPSession(p);
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const f = join(tmp, `${String(frames.length).padStart(5, '0')}.jpg`);
    writeFileSync(f, Buffer.from(data, 'base64')); frames.push({ f, t: metadata.timestamp });
    await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: VP[w].width * (w === 390 ? 2 : 1), maxHeight: VP[w].height * (w === 390 ? 2 : 1), everyNthFrame: 1 });
  await p.evaluate(async () => { const { run } = await import('/lab/f2-presentation/compare/tour.js'); await new Promise((r) => run([window], (ph) => { if (!ph) r(); })); });
  await p.waitForTimeout(400);
  await cdp.send('Page.stopScreencast'); await ctx.close();
  // lista concat con la duración real de cada frame
  const list = frames.map((x, i) => `file '${x.f}'\nduration ${((frames[i + 1]?.t ?? x.t + 1 / 30) - x.t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).f}'\n`;
  writeFileSync(join(tmp, 'list.txt'), list);
  const file = join(OUT, `${name}-${w}.mp4`);
  execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-fps_mode', 'vfr', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  rmSync(tmp, { recursive: true, force: true });
  const dur = frames.at(-1).t - frames[0].t;
  log[`${name}-${w}`] = { frames: frames.length, segundos: +dur.toFixed(1), fps_capturados: +(frames.length / dur).toFixed(1), MB: +(statSync(file).size / 1e6).toFixed(1) };
  console.log(`${name}-${w}`, JSON.stringify(log[`${name}-${w}`]));
}
await b.close();
writeFileSync(join(OUT, 'recordings.json'), JSON.stringify({ metodo: 'CDP Page.startScreencast (JPEG q88) + ffmpeg del sistema (H.264 CRF 20, duración real por frame)', ...log }, null, 2) + '\n');
