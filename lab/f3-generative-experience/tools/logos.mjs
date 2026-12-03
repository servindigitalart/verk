// F3.2 · logos reales optimizados para el portfolio → portfolio/assets/*.webp + logos.json
// Fuente: public/project-logos/ (solo lectura). No se inventa ningún logo: UX Analyzer no tiene y se marca como pendiente.
// Placa = fondo propio del logo si es opaco (color de su esquina), o cream si es transparente (versión oscura del logo).
import { createRequire } from 'node:module'; import { writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const F3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(F3, '../..');
const sharp = createRequire(join(ROOT, 'package.json'))('sharp');
const SRC = (f) => join(ROOT, 'public/project-logos', f);
const L = {
  'SIS-01': { f: 'sonoro/favicon.svg', kind: 'icon' },
  'SIS-02': { f: 'doclink/doclink-logo-dark.png', kind: 'wordmark' },
  'SIS-03': { f: 'prisma/logo.png', kind: 'cover' },
  'SIS-05': { f: 'cleansolaraus/favicon.svg', kind: 'icon', preview: { f: 'cleansolaraus/og-default.svg', label: 'Tarjeta Open Graph del sitio (recurso del proyecto)' } },
  'SIS-06': { f: 'riot/riot-logo.png', kind: 'cover' },
  'SIS-07': { f: 'bufon/BUFON-LOGO.png', kind: 'cover' },
  'SIS-08': { f: 'fibos/isonegro.png', kind: 'icon' },
  'SIS-09': { f: 'bloom undies/bloom undies logo simplificado con coral.png', kind: 'cover' },
  'SIS-10': { f: 'waterlu/waterlu-logo-naranja-transparente.png', kind: 'wordmark' },
};
const out = {};
for (const [id, l] of Object.entries(L)) {
  const src = SRC(l.f), img = sharp(src, { density: 300 });
  const meta = await img.metadata();
  // color de fondo propio: un píxel en el borde izquierdo a media altura (las esquinas pueden ser transparentes si el fondo es redondeado)
  const m72 = await sharp(src, { density: 72 }).metadata();
  const { data } = await sharp(src, { density: 72 }).ensureAlpha().extract({ left: Math.max(1, Math.round(m72.width * .02)), top: Math.round(m72.height / 2), width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
  const opaque = (await sharp(src, { density: 72 }).stats()).isOpaque || data[3] > 128;   // esquina visualmente opaca → la placa toma su color
  const plate = opaque ? `#${[data[0], data[1], data[2]].map((x) => x.toString(16).padStart(2, '0')).join('')}` : '#F0EEE9';
  const file = `assets/${id.toLowerCase()}.webp`;
  const { data: webp, info: r } = await sharp(src, { density: 300 }).resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: false }).webp({ quality: 86, alphaQuality: 90 }).toBuffer({ resolveWithObject: true });
  // se sirve el más ligero: los SVG siguen siendo vectoriales (original de public/, solo lectura); un WebP que pese más que su PNG se descarta
  const origKB = statSync(src).size / 1024, useOrig = l.f.endsWith('.svg') || origKB <= r.size / 1024;
  if (!useOrig) writeFileSync(join(F3, 'portfolio', file), webp);                 // solo se escribe lo que se sirve
  out[id] = { src: useOrig ? `/public/project-logos/${encodeURI(l.f)}` : `../portfolio/${file}`, w: useOrig && meta.width < 64 ? 512 : r.width, h: useOrig && meta.height < 64 ? 512 : r.height, kind: l.kind, plate, source: `public/project-logos/${l.f}`, originalKB: +origKB.toFixed(1), servedKB: +(useOrig ? origKB : r.size / 1024).toFixed(1) };
  if (l.preview) {
    const pf = `assets/${id.toLowerCase()}-preview.webp`;
    const pr = await sharp(SRC(l.preview.f), { density: 150 }).resize({ width: 1200 }).webp({ quality: 82 }).toFile(join(F3, 'portfolio', pf));
    out[id].preview = { src: `../portfolio/${pf}`, w: pr.width, h: pr.height, label: l.preview.label, kb: +(pr.size / 1024).toFixed(1) };
  }
  console.log(id, l.f, `${out[id].originalKB} KB → ${out[id].servedKB} KB`, plate, out[id].preview ? `+ preview ${out[id].preview.kb} KB` : '');
}
writeFileSync(join(F3, 'portfolio/assets/logos.json'), JSON.stringify(out, null, 2) + '\n');
