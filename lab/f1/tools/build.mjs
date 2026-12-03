// F1 · build del laboratorio. Uso: node lab/f1/tools/build.mjs
// 1) Incrusta las marcas oficiales (lab/brand/*.svg) en los HTML: nunca se redibujan.
// 2) Genera sculpture/src/paths.gen.js con los paths oficiales del isotipo.
// 3) Empaqueta los chunks con el esbuild ya instalado y mide min + gzip -9 (KiB) → lab/f1/sizes.json.
// No toca nada fuera de lab/f1.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';

const F1 = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(F1, '../..');
const esbuild = createRequire(join(ROOT, 'package.json'))('esbuild');

const svg = (f) => readFileSync(join(ROOT, 'lab/brand', f), 'utf8');
const inner = (s) => s.slice(s.indexOf('>', s.indexOf('<svg')) + 1, s.lastIndexOf('</svg>')).trim();
const iso = svg('isotipo.svg'), word = svg('wordmark.svg');
const ISOTIPO = inner(iso), WORDMARK = inner(word);

// 2) paths del isotipo para el 3D
const bars = [...iso.matchAll(/<path class="(bar-\d)" d="([^"]+)"/g)].map((m) => ({ cls: m[1], d: m[2] }));
if (bars.length !== 3) throw new Error('isotipo.svg: se esperaban 3 paths');
writeFileSync(join(F1, 'sculpture/src/paths.gen.js'),
  `// GENERADO por tools/build.mjs desde lab/brand/isotipo.svg. No editar.\nexport const VIEWBOX = [567, 739];\nexport const BARS = ${JSON.stringify(bars)};\n`);

// 1) plantillas
const fill = (html) => html.replaceAll('{{ISOTIPO}}', ISOTIPO).replaceAll('{{WORDMARK}}', WORDMARK);
for (const dir of ['hero', 'sculpture', 'motion', 'sequence']) {
  const tpl = join(F1, dir, 'index.tpl.html');
  if (existsSync(tpl)) writeFileSync(join(F1, dir, 'index.html'), fill(readFileSync(tpl, 'utf8')));
}
const sys = join(F1, 'systems/render.mjs');
if (existsSync(sys)) {
  const { render } = await import(pathToFileURL(sys).href + '?t=' + Date.now());
  writeFileSync(join(F1, 'systems/index.html'), fill(render()));
}

// 3) chunks
const entries = {
  'sculpture/dist/three.js': 'sculpture/src/entry-three.js',
  'sculpture/dist/webgl2.js': 'sculpture/src/entry-webgl2.js',
  'motion/dist/pointer-motion.js': 'motion/src/pointer-motion.js',
  'motion/dist/pointer-vanilla.js': 'motion/src/pointer-vanilla.js',
};
const sizes = { tool: `esbuild ${esbuild.version} · bundle · minify · esm · gzip -9`, unit: 'KiB', chunks: {} };
for (const [out, src] of Object.entries(entries)) {
  if (!existsSync(join(F1, src))) continue;
  mkdirSync(dirname(join(F1, out)), { recursive: true });
  const r = await esbuild.build({
    entryPoints: [join(F1, src)], outfile: join(F1, out), bundle: true, minify: true,
    format: 'esm', target: 'es2020', metafile: true, legalComments: 'none', absWorkingDir: ROOT,
  });
  const code = readFileSync(join(F1, out));
  const byPkg = {};
  for (const [p, i] of Object.entries(r.metafile.outputs[relative(ROOT, join(F1, out))].inputs)) {
    const k = p.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1] ?? 'propio (lab/f1)';
    byPkg[k] = +(((byPkg[k] ?? 0) * 1024 + i.bytesInOutput) / 1024).toFixed(2);
  }
  sizes.chunks[out] = { min: +(code.length / 1024).toFixed(2), gzip: +(gzipSync(code, { level: 9 }).length / 1024).toFixed(2), minByPackage: byPkg };
}
writeFileSync(join(F1, 'sizes.json'), JSON.stringify(sizes, null, 2) + '\n');
console.log(JSON.stringify(sizes, null, 2));
