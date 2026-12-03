// F3 · build del laboratorio. Uso: node lab/f3-generative-experience/tools/build.mjs
// 1) Plantillas con las marcas oficiales (lab/brand/*.svg), sin redibujar.
// 2) Un chunk por variante (runtime + escena) y uno del header, con el esbuild ya instalado → sizes.json (min + gzip -9).
// Solo escribe dentro de lab/f3-generative-experience. Lee F1/F2 sin modificarlos.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
const F3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = join(F3, '../..');
const esbuild = createRequire(join(ROOT, 'package.json'))('esbuild');
const inner = (f) => { const s = readFileSync(join(ROOT, 'lab/brand', f), 'utf8'); return s.slice(s.indexOf('>', s.indexOf('<svg')) + 1, s.lastIndexOf('</svg>')).trim(); };
const ISOTIPO = inner('isotipo.svg'), WORDMARK = inner('wordmark.svg');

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
const HERO = `  <section class="hero" id="top" data-surface="cream" data-field data-calm=".hero-meta, .hero-copy, .sub, .ctas" aria-labelledby="h1">
    <p class="hero-meta label muted">Estudio de infraestructura digital · León, Gto. ⏳</p>
    <div class="hero-copy"><h1 class="h1" id="h1"><span>Construimos sistemas.</span> <span>No sitios.</span></h1></div>
    <svg class="mark" viewBox="0 0 567 739" fill="currentColor" aria-hidden="true">${ISOTIPO}</svg>
    <p class="sub">De la primera visita al cliente que paga — sin seguimiento manual, sin leads perdidos, sin plantillas.</p>
    <div class="ctas"><a class="btn btn-lime" href="#servicios">Ver cómo funciona</a><a class="btn btn-ghost" href="#sistemas">Ver sistemas</a></div>
    <div class="field-ctl"><button class="field-pause" type="button" aria-pressed="false">Pausar</button><button class="field-burst" type="button">Intensificar</button></div>
  </section>`;

// Sistemas: datos verificados en F1 (lectura) + política de embebido comprobada el 2026-11-04 (portfolio/embed.json)
const { SYSTEMS, STATES } = await import(pathToFileURL(join(ROOT, 'lab/f1/systems/data.mjs')).href);
const EMBED = existsSync(join(F3, 'portfolio/embed.json')) ? JSON.parse(readFileSync(join(F3, 'portfolio/embed.json'), 'utf8')) : { sites: {} };
const LOGOS = existsSync(join(F3, 'portfolio/assets/logos.json')) ? JSON.parse(readFileSync(join(F3, 'portfolio/assets/logos.json'), 'utf8')) : {};
const DATA = SYSTEMS.map((s) => ({ ...s, stateLabel: STATES[s.state], embed: s.url ? EMBED.sites[s.url] ?? null : null, logoOpt: LOGOS[s.id] ?? null }));
mkdirSync(join(F3, 'portfolio'), { recursive: true });
writeFileSync(join(F3, 'portfolio/systems.gen.json'), JSON.stringify({ nota: 'GENERADO por tools/build.mjs desde lab/f1/systems/data.mjs + portfolio/embed.json + portfolio/assets/logos.json. No editar.', systems: DATA }, null, 2) + '\n');

const R = await import(pathToFileURL(join(F3, 'portfolio/render.mjs')).href + '?t=' + Date.now());
const PF_INDEX = R.renderIndex(DATA), PF_COLLECTION = R.renderCollection(DATA), PF_DATA = R.renderData(DATA, EMBED);
const fill = (s) => s.replaceAll('{{PF_INDEX}}', PF_INDEX).replaceAll('{{PF_COLLECTION}}', PF_COLLECTION).replaceAll('{{PF_DATA}}', PF_DATA).replaceAll('{{HEADER}}', HEADER).replaceAll('{{HERO}}', HERO).replaceAll('{{ISOTIPO}}', ISOTIPO).replaceAll('{{WORDMARK}}', WORDMARK);
for (const dir of ['hero', 'page', 'portfolio', 'header', 'compare']) {
  const tpl = join(F3, dir, 'index.tpl.html');
  if (existsSync(tpl)) writeFileSync(join(F3, dir, 'index.html'), fill(readFileSync(tpl, 'utf8')));
}

const chunks = {
  'dist/liquid.js': `import { startField } from './core/runtime.js'; import s from './variants/liquid.js'; startField(s);`,
  'dist/fluid.js': `import { startField } from './core/runtime.js'; import s from './variants/fluid.js'; startField(s);`,
  'dist/reaction.js': `import { startField } from './core/runtime.js'; import s from './variants/reaction.js'; startField(s);`,
  'dist/header.js': `export { initHeader } from './core/header.js';`,
  'dist/portfolio.js': existsSync(join(F3, 'portfolio/portfolio.js')) ? `export * from './portfolio/portfolio.js';` : null,
};
const sizes = { tool: `esbuild ${esbuild.version} · bundle · minify · esm · gzip -9`, unit: 'KiB', chunks: {} };
mkdirSync(join(F3, 'dist'), { recursive: true });
for (const [out, src] of Object.entries(chunks)) {
  if (!src) continue;
  await esbuild.build({ stdin: { contents: src, resolveDir: F3, sourcefile: 'entry-' + out.replace('dist/', '') }, outfile: join(F3, out), bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'none', absWorkingDir: ROOT });
  const code = readFileSync(join(F3, out));
  sizes.chunks[out] = { min: +(code.length / 1024).toFixed(2), gzip: +(gzipSync(code, { level: 9 }).length / 1024).toFixed(2) };
}
writeFileSync(join(F3, 'sizes.json'), JSON.stringify(sizes, null, 2) + '\n');
console.log(JSON.stringify(sizes.chunks));
