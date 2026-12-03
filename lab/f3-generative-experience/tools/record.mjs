// F3 · vídeos de interacción → media/*.mp4 + media/recordings.json. Requiere `npm run lab`.
// Captura: screencast de Chrome por CDP (JPEG con marca de tiempo real). Codificación: ffmpeg del sistema (/usr/local/bin/ffmpeg),
// H.264 con la duración real de cada frame. No descarga nada (igual que F2 Presentation).
// Uso: node lab/f3-generative-experience/tools/record.mjs [hero|header|portfolio]
import { createRequire } from 'node:module'; import { mkdirSync, rmSync, statSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const F3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(join(F3, '../../package.json'))('playwright');
const B = 'http://127.0.0.1:4400/lab/f3-generative-experience';
const OUT = join(F3, 'media'); mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
const logFile = join(OUT, 'recordings.json');
const log = existsSync(logFile) ? JSON.parse(readFileSync(logFile, 'utf8')) : {};
log.metodo = 'Screencast de Chrome por CDP (JPEG q88; escritorio a 960 px y q80, marca de tiempo real por frame) + ffmpeg del sistema (H.264 CRF 20, duración real por frame). Mismo guion para las tres variantes.';
const b = await chromium.launch({ channel: 'chrome' });
{ const p = await b.newPage(); await p.goto(`${B}/hero/?v=liquid`, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200); await p.close(); } // calentar GPU

async function record(name, url, vp, script, { mobile = false, capW = vp.width * (mobile ? 2 : 1), q = 88 } = {}) {
  const ctx = await b.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto(B + url, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const tmp = join(OUT, `.tmp-${name}`); rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp);
  const frames = [], cdp = await ctx.newCDPSession(p);
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => { const f = join(tmp, `${String(frames.length).padStart(5, '0')}.jpg`); writeFileSync(f, Buffer.from(data, 'base64')); frames.push({ f, t: metadata.timestamp }); await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); });
  // captura más ligera en escritorio: a 1440 px el JPEG de un halftone es caro y la captura caía a 12 fps compitiendo con la animación
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: q, maxWidth: capW, maxHeight: Math.round(capW * vp.height / vp.width) });
  await script(p);
  await cdp.send('Page.stopScreencast'); await ctx.close();
  frames.sort((x, y) => x.t - y.t);   // el screencast puede entregar frames desordenados: una duración negativa invalida la lista de ffmpeg
  const list = frames.map((x, i) => `file '${x.f}'\nduration ${Math.max(.001, (frames[i + 1]?.t ?? x.t + 1 / 30) - x.t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).f}'\n`;
  writeFileSync(join(tmp, 'list.txt'), list);
  const file = join(OUT, `${name}.mp4`);
  execFileSync('/usr/local/bin/ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-fps_mode', 'vfr', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  rmSync(tmp, { recursive: true, force: true });
  const dur = frames.at(-1).t - frames[0].t;
  log[name] = { frames: frames.length, segundos: +dur.toFixed(1), fps: +(frames.length / dur).toFixed(1), MB: +(statSync(file).size / 1e6).toFixed(1) };
  console.log(name, JSON.stringify(log[name]));
}
const wait = (p, ms) => p.waitForTimeout(ms);
if (!only || only === 'hero') for (const v of ['liquid', 'fluid', 'reaction']) {
  // escritorio: autónomo 6 s → cursor real 5 s → ráfaga → scroll fuera y vuelta
  await record(`${v}-1440`, `/hero/?v=${v}&tour&mode=auto`, { width: 1440, height: 900 }, async (p) => {
    await wait(p, 6000);
    await p.evaluate(() => window.__f3.set({ mode: 'interactive' }));
    for (let i = 0; i < 130; i++) { const a = i / 13; await p.mouse.move(720 + 380 * Math.cos(a), 450 + 230 * Math.sin(a * 1.3)); await wait(p, 30); }
    await p.mouse.click(1080, 560); await wait(p, 1600);
    await p.mouse.move(-10, -10);
    for (let y = 0; y <= 520; y += 12) { await p.evaluate((yy) => scrollTo(0, yy), y); await wait(p, 16); }
    await wait(p, 600);
    for (let y = 520; y >= 0; y -= 12) { await p.evaluate((yy) => scrollTo(0, yy), y); await wait(p, 16); }
    await wait(p, 900);
  }, { capW: 960, q: 80 });
  // móvil: autónomo 4 s → taps (ráfagas) → scroll
  await record(`${v}-390`, `/hero/?v=${v}&tour&mode=auto`, { width: 390, height: 844 }, async (p) => {
    await wait(p, 4000);
    await p.evaluate(() => window.__f3.set({ mode: 'interactive' }));
    for (const [x, y] of [[300, 430], [120, 560], [260, 320]]) { await p.touchscreen.tap(x, y); await wait(p, 1300); }
    for (let y = 0; y <= 500; y += 12) { await p.evaluate((yy) => scrollTo(0, yy), y); await wait(p, 16); }
    await wait(p, 500);
    for (let y = 500; y >= 0; y -= 12) { await p.evaluate((yy) => scrollTo(0, yy), y); await wait(p, 16); }
    await wait(p, 800);
  }, { mobile: true });
}
if (!only || only === 'header') {
  const tour = async (p) => { await wait(p, 800); const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); for (let y = 0; y <= max; y += 14) { await p.evaluate((yy) => scrollTo(0, yy), y); await wait(p, 16); } await wait(p, 400); for (let y = max; y >= 0; y -= 60) { await p.evaluate((yy) => scrollTo(0, yy), y); await wait(p, 16); } await wait(p, 600); };
  await record('header-route-mark-1440', '/page/?nofield&ind=route-mark', { width: 1440, height: 900 }, tour);
  await record('header-coords-390', '/page/?nofield&ind=coords', { width: 390, height: 844 }, tour, { mobile: true });
}
if (!only || only === 'portfolio') {
  for (const pr of ['index', 'collection']) await record(`portfolio-${pr}-1440`, `/portfolio/?p=${pr}`, { width: 1440, height: 900 }, async (p) => {
    await p.evaluate(() => document.querySelector('#sistemas').scrollIntoView()); await wait(p, 900);
    for (const id of ['SIS-01', 'SIS-03', 'SIS-05', 'SIS-07', 'SIS-08', 'SIS-10']) { const el = p.locator(`[data-open="${id}"]:visible`); await el.scrollIntoViewIfNeeded(); await el.hover(); await wait(p, 650); }
    await p.locator('[data-open="SIS-05"]:visible').click(); await wait(p, 1400);
    await p.click('#sp-t1'); await wait(p, 1300); await p.click('#sp-t2'); await wait(p, 1500);
    await p.click('.sp-wide'); await wait(p, 1000); await p.keyboard.press('Escape'); await wait(p, 700);
  });
}
await b.close();
writeFileSync(logFile, JSON.stringify(log, null, 2) + '\n');
