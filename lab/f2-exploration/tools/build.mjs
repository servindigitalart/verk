// F2 · build del laboratorio. Uso: node lab/f2-exploration/tools/build.mjs
// 1) Marcas oficiales (lab/brand/*.svg) incrustadas sin redibujar · 2) paths.gen.js para el SDF
// 3) Sistemas: lee (sin modificar) lab/f1/systems/data.mjs, fuente ya verificada en F1
// 4) Chunks con el esbuild ya instalado + min/gzip -9 → sizes.json. No toca nada fuera de lab/f2-exploration.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';

const F2 = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(F2, '../..');
const esbuild = createRequire(join(ROOT, 'package.json'))('esbuild');
const svg = (f) => readFileSync(join(ROOT, 'lab/brand', f), 'utf8');
const inner = (s) => s.slice(s.indexOf('>', s.indexOf('<svg')) + 1, s.lastIndexOf('</svg>')).trim();
const iso = svg('isotipo.svg');
const ISOTIPO = inner(iso), WORDMARK = inner(svg('wordmark.svg'));

const bars = [...iso.matchAll(/<path class="(bar-\d)" d="([^"]+)"/g)].map((m) => ({ cls: m[1], d: m[2] }));
if (bars.length !== 3) throw new Error('isotipo.svg: se esperaban 3 paths');
writeFileSync(join(F2, 'field/src/paths.gen.js'), `// GENERADO por tools/build.mjs desde lab/brand/isotipo.svg. No editar.\nexport const VIEWBOX = [567, 739];\nexport const BARS = ${JSON.stringify(bars)};\n`);

const HEADER = `<header class="nav" data-nav-root>
  <div class="pill" data-pill data-v="cream">
    <a class="nav-mark" href="#top" aria-label="verk — inicio"><svg viewBox="0 0 902 217" fill="currentColor" aria-hidden="true">{{WORDMARK}}</svg></a>
    <nav class="nav-links" aria-label="Secciones"><a href="#servicios">Servicios</a><a href="#metodo">Método</a><a href="#sistemas">Sistemas</a><a href="#contacto">Contacto</a></nav>
    <a class="btn nav-cta" href="#contacto">Auditoría</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
  </div>
</header>
<div class="menu" id="menu" hidden>
  <a href="#servicios">Servicios</a><a href="#metodo">Método</a><a href="#sistemas">Sistemas</a><a href="#contacto">Contacto</a>
  <a class="btn btn-lime" href="#contacto">Solicitar auditoría</a>
</div>`;

const { SYSTEMS, STATES } = await import(pathToFileURL(join(ROOT, 'lab/f1/systems/data.mjs')).href);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const SYSROWS = SYSTEMS.map((s, i) => `<li class="sys" style="--i:${i}"><span class="label muted">${s.id}</span><b>${esc(s.name)}</b><span class="label state" data-state="${s.state}"><i aria-hidden="true"></i>${STATES[s.state]}${s.statePending ? ' ⏳' : ''}</span><p class="muted">${esc(s.glosa ?? '')}</p></li>`).join('\n      ');

const fill = (html) => html.replaceAll('{{HEADER}}', HEADER).replaceAll('{{SYSROWS}}', SYSROWS).replaceAll('{{ISOTIPO}}', ISOTIPO).replaceAll('{{WORDMARK}}', WORDMARK);
for (const dir of ['hero', 'field', 'page']) {
  const tpl = join(F2, dir, 'index.tpl.html');
  if (existsSync(tpl)) writeFileSync(join(F2, dir, 'index.html'), fill(readFileSync(tpl, 'utf8')));
}

const entries = { 'field/dist/field.js': 'field/src/field.js', 'shared/dist/header.js': 'shared/header.js' };
const sizes = { tool: `esbuild ${esbuild.version} · bundle · minify · esm · gzip -9`, unit: 'KiB', chunks: {} };
for (const [out, src] of Object.entries(entries)) {
  mkdirSync(dirname(join(F2, out)), { recursive: true });
  await esbuild.build({ entryPoints: [join(F2, src)], outfile: join(F2, out), bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'none', absWorkingDir: ROOT });
  const code = readFileSync(join(F2, out));
  sizes.chunks[out] = { min: +(code.length / 1024).toFixed(2), gzip: +(gzipSync(code, { level: 9 }).length / 1024).toFixed(2) };
}
writeFileSync(join(F2, 'sizes.json'), JSON.stringify(sizes, null, 2) + '\n');
console.log(JSON.stringify(sizes.chunks));
console.log('ok:', relative(ROOT, F2));
