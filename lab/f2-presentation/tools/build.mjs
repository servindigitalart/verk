// F2 · presentación · build. Uso: node lab/f2-presentation/tools/build.mjs
// Rellena plantillas con las marcas oficiales (lab/brand) y empaqueta la variante del campo. Solo escribe en lab/f2-presentation.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
const P = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(P, '../..');
const esbuild = createRequire(join(ROOT, 'package.json'))('esbuild');
const inner = (f) => { const s = readFileSync(join(ROOT, 'lab/brand', f), 'utf8'); return s.slice(s.indexOf('>', s.indexOf('<svg')) + 1, s.lastIndexOf('</svg>')).trim(); };
const ISOTIPO = inner('isotipo.svg'), WORDMARK = inner('wordmark.svg');
// Mismo marcado de header que lab/f2-exploration (estructura aprobada)
const HEADER = `<header class="nav" data-nav-root>
  <div class="pill" data-pill data-v="cream">
    <a class="nav-mark" href="#top" aria-label="verk — inicio"><svg viewBox="0 0 902 217" fill="currentColor" aria-hidden="true">${WORDMARK}</svg></a>
    <nav class="nav-links" aria-label="Secciones"><a href="#servicios">Servicios</a><a href="#metodo">Método</a><a href="#sistemas">Sistemas</a><a href="#contacto">Contacto</a></nav>
    <a class="btn nav-cta" href="#contacto">Auditoría</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
  </div>
</header>
<div class="menu" id="menu" hidden>
  <a href="#servicios">Servicios</a><a href="#metodo">Método</a><a href="#sistemas">Sistemas</a><a href="#contacto">Contacto</a>
  <a class="btn btn-lime" href="#contacto">Solicitar auditoría</a>
</div>`;
for (const dir of ['hero']) {
  const tpl = join(P, dir, 'index.tpl.html');
  if (existsSync(tpl)) writeFileSync(join(P, dir, 'index.html'), readFileSync(tpl, 'utf8').replaceAll('{{HEADER}}', HEADER).replaceAll('{{ISOTIPO}}', ISOTIPO).replaceAll('{{WORDMARK}}', WORDMARK));
}
mkdirSync(join(P, 'hero/dist'), { recursive: true });
await esbuild.build({ entryPoints: [join(P, 'hero/src/field.js')], outfile: join(P, 'hero/dist/field.js'), bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'none', absWorkingDir: ROOT });
const code = readFileSync(join(P, 'hero/dist/field.js'));
const sizes = { 'hero/dist/field.js': { min: +(code.length / 1024).toFixed(2), gzip: +(gzipSync(code, { level: 9 }).length / 1024).toFixed(2) } };
writeFileSync(join(P, 'sizes.json'), JSON.stringify(sizes, null, 2) + '\n');
console.log(JSON.stringify(sizes));
