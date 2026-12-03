// F1 · hojas de comparación (capturas lado a lado) → lab/f1/shots/_sheets/*.png
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F1 = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(join(F1, '../../package.json'))('sharp');
const OUT = join(F1, 'shots/_sheets'); mkdirSync(OUT, { recursive: true });
const S = (f) => join(F1, 'shots', f);

// filas de imágenes, cada celda escalada a la altura h
async function sheet(name, rows, { h = 520, gap = 16 } = {}) {
  const rendered = [];
  for (const row of rows) {
    const cells = [];
    for (const f of row) {
      const meta = await sharp(S(f)).metadata();
      const buf = await sharp(S(f)).resize({ height: h }).png().toBuffer();
      cells.push({ buf, w: (await sharp(buf).metadata()).width });
    }
    rendered.push(cells);
  }
  const W = Math.max(...rendered.map((r) => r.reduce((s, c) => s + c.w + gap, gap)));
  const H = rendered.length * (h + gap) + gap;
  const comp = []; rendered.forEach((r, i) => { let x = gap; for (const c of r) { comp.push({ input: c.buf, left: x, top: gap + i * (h + gap) }); x += c.w + gap; } });
  await sharp({ create: { width: W, height: H, channels: 3, background: '#cfccc4' } }).composite(comp).png().toFile(join(OUT, name + '.png'));
  console.log(name, W, '×', H);
}

await sheet('hero-jerarquias', ['a', 'b', 'c', 'd'].map((v) => [`hero/v${v}-1440.png`, `hero/v${v}-768.png`, `hero/v${v}-390.png`]), { h: 420 });
await sheet('hero-movil-1-1-vs-fit', [['hero/va-390.png', 'hero/va-mfit-390.png', 'hero/va-cta-b-1440.png']], { h: 640 });
await sheet('escultura-a-vs-b', [['sculpture/three-1440.png', 'sculpture/webgl2-1440.png', 'sculpture/poster-1440.png'],
  ['sculpture/three-despiece-1440.png', 'sculpture/webgl2-despiece-1440.png', 'sculpture/reduced-motion-1440.png'],
  ['sculpture/three-cursor-1440.png', 'sculpture/webgl2-cursor-1440.png'],
  ['sculpture/three-390.png', 'sculpture/webgl2-390.png', 'sculpture/three-768.png', 'sculpture/webgl2-768.png']], { h: 440 });
await sheet('escultura-fidelidad', [['sculpture/fidelity-three.png', 'sculpture/fidelity-webgl2.png', 'sculpture/fidelity-three-nobevel.png', 'sculpture/fidelity-webgl2-nobevel.png']], { h: 520 });
await sheet('motion-estados', [['motion/motion-hover-cta-1440.png', 'motion/vanilla-hover-cta-1440.png'], ['motion/motion-hover-fila-ink-1440.png', 'motion/vanilla-hover-fila-ink-1440.png'], ['motion/sobre-texto-1440.png', 'motion/press-1440.png', 'motion/wordmark-hover-y-1440.png'], ['motion/reduced-motion-1440.png', 'motion/tactil-768.png', 'motion/tactil-390.png']], { h: 380 });
await sheet('secuencia-barridos', [['sequence/barrido-clip-a-medias-1440.png', 'sequence/barrido-transform-a-medias-1440.png', 'sequence/barrido-clip-a-medias-390.png', 'sequence/barrido-transform-a-medias-390.png'], ['sequence/barras-cruzando-1440.png', 'sequence/barras-cruzando-390.png', 'sequence/nav-violet-1440.png', 'sequence/nav-ink-1440.png', 'sequence/nav-lime-1440.png']], { h: 380 });
await sheet('secuencia-completa', [['sequence/completa-estado-final-1440.png', 'sequence/completa-estado-final-768.png', 'sequence/completa-estado-final-390.png', 'sequence/reduced-motion-390.png']], { h: 1600 });
await sheet('sistemas', [['systems/cabecera-1440.png', 'systems/sis-01-1440.png', 'systems/sis-04-sin-logo-1440.png'], ['systems/sis-08-los-fibos-1440.png', 'systems/sis-08-ficha-abierta-1440.png', 'systems/sis-10-1440.png']], { h: 420 });
await sheet('sistemas-responsive', [['systems/completa-768.png', 'systems/completa-390.png', 'systems/sis-08-sin-js-390.png']], { h: 1600 });
