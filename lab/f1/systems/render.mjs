// F1.5 · genera systems/index.html desde data.mjs (HTML estático: todo el contenido existe sin JS).
import { SYSTEMS, STATES } from './data.mjs';
import { BARS } from '../sculpture/src/paths.gen.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const PENDING = '<span class="pend" title="Pendiente de aprobación">⏳</span>';

// Diagrama SVG desde las capas reales. desktop: escalera diagonal (avanza a la derecha por cada paso) · mobile: vertical.
function diagram(layers, mode) {
  const W = mode === 'desktop' ? 540 : 358, nw = mode === 'desktop' ? 320 : 358, nh = 52, gap = 22, n = layers.length;
  const step = mode === 'desktop' ? (W - nw) / (n - 1) : 0, H = n * nh + (n - 1) * gap;
  let g = '';
  layers.forEach(([layer, detail], i) => {
    const x = i * step + 0.5, y = i * (nh + gap) + 0.5;
    if (i < n - 1) {
      const x1 = x + 36, y1 = y + nh, x2 = (i + 1) * step + 36.5, y2 = y1 + gap, ym = y1 + gap / 2;
      g += `<path class="dg-c" style="--i:${i}" d="M${x1} ${y1}V${ym}H${x2}V${y2}"/>`;
    }
    g += `<g class="dg-n" style="--i:${i}"><rect x="${x}" y="${y}" width="${nw - 1}" height="${nh}" rx="${nh / 2}"/>`
      + `<text class="dg-l" x="${x + 24}" y="${y + 21}">${esc(String(i + 1).padStart(2, '0') + ' · ' + layer.toUpperCase())}</text>`
      + `<text class="dg-d" x="${x + 24}" y="${y + 39}" lang="en">${esc(detail)}</text></g>`;
  });
  return `<svg class="dg dg-${mode}" viewBox="0 0 ${W + 1} ${H + 1}" aria-hidden="true">${g}</svg>`;
}

// Preview: el logo real dentro de la barra oficial bar-1 usada como máscara (doc 21 §5: «la barra como ventana»)
function preview(s) {
  if (!s.logo) return '<p class="pv-none label">Sin logo · pausa conceptual (doc 16)</p>';
  const id = `m-${s.id.toLowerCase()}`;
  return `<svg class="pv" viewBox="6 6 348 456" role="img" aria-label="Logo de ${esc(s.name)}"><clipPath id="${id}"><path d="${BARS[0].d}"/></clipPath>`
    + `<g clip-path="url(#${id})"><rect x="0" y="0" width="360" height="470" fill="var(--cream)"/>`
    + `<image href="${esc(s.logo)}" x="60" y="150" width="240" height="160" preserveAspectRatio="xMidYMid meet"/></g></svg>`;
}

function state(s) {
  return `<span class="state st-${s.state}"><i aria-hidden="true"></i>${STATES[s.state]}${s.statePending ? ` <span class="pend-txt">⏳ por confirmar</span>` : ''}</span>`;
}

function article(s) {
  const link = s.url ? `<a class="ext" href="${esc(s.url)}" rel="noopener">${esc(s.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>` : '';
  const note = s.urlNote ? `<span class="muted">${esc(s.urlNote)}</span>` : '';
  return `
  <article class="sys" id="${s.id.toLowerCase()}" aria-labelledby="${s.id}-n">
    <div class="spine label">
      <span class="sid">${s.id}</span>
      ${state(s)}
      <span class="muted">${s.cap.map(esc).join(' · ')}${s.pending ? ' ' + PENDING : ''}</span>
    </div>
    <div class="idx">
      <h3 class="name" id="${s.id}-n">${esc(s.name)}</h3>
      <p class="glosa">${esc(s.glosa)}${s.pending ? ' ' + PENDING : ''}</p>
      <details>
        <summary class="label">Ver ficha</summary>
        <dl>
          ${s.title ? `<dt class="label">Título editorial ${PENDING}</dt><dd>${esc(s.title)}</dd>` : ''}
          <dt class="label">Sistema${s.pending ? ' ' + PENDING : ''}</dt><dd>${esc(s.system)}</dd>
          <dt class="label">Stack</dt><dd lang="en">${esc(s.tech)}</dd>
          ${link || note ? `<dt class="label">URL</dt><dd>${link} ${note}</dd>` : ''}
        </dl>
      </details>
    </div>
    <figure class="panel">
      ${preview(s)}
      ${diagram(s.layers, 'desktop')}${diagram(s.layers, 'mobile')}
      <figcaption class="label muted">Arquitectura · ${s.layers.length} capas${s.pending ? ' · diagrama [REC] ' + PENDING : ''}</figcaption>
      <ol class="sr-only" aria-label="Capas de ${esc(s.name)}">${s.layers.map(([l, d]) => `<li lang="en">${esc(l)}: ${esc(d)}</li>`).join('')}</ol>
    </figure>
  </article>`;
}

export function render() {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>F1.5 · Sistemas</title>
<script>document.documentElement.classList.add('js')</script>
<link rel="stylesheet" href="../shared/base.css">
<link rel="stylesheet" href="systems.css">
</head>
<body data-surface="ink">
<main class="page-grid">
  <section class="head" data-surface="ink" aria-labelledby="t">
    <p class="label muted">04 · Sistemas · ${SYSTEMS.length} sistemas · SIS-01 a SIS-${String(SYSTEMS.length).padStart(2, '0')}</p>
    <h2 class="h2" id="t">Sistemas.</h2>
    <p class="legend label">
      <span class="state st-op"><i aria-hidden="true"></i>Operativo</span>
      <span class="state st-evo"><i aria-hidden="true"></i>En Evolución</span>
      <span class="state st-inv"><i aria-hidden="true"></i>Investigación</span>
      <span class="state st-dev"><i aria-hidden="true"></i>Desarrollo Activo</span>
    </p>
  </section>
  <section class="list" aria-label="Índice de sistemas">
    ${SYSTEMS.map(article).join('\n')}
  </section>
</main>
<div class="lab-notes">
  <p><b>F1.5 · lab</b> · fuentes: <code>docs/project-content/</code>, doc 16 Part 5 (capas), textos de producción (glosas) y resumen técnico de Los Fibos (doc 22 §9.4.3).</p>
  <p><b>⏳ en pantalla</b> = pendiente de tu aprobación: el estado «Operativo» de Los Fibos; su título, descripción, capacidad, glosa y diagrama ([REC]); las URL de DocLink y Los Fibos. Las previews usan los PNG existentes sin optimizar (en F3 irían por <code>astro:assets</code>).</p>
</div>
<script type="module">
  // Reconstrucción capa a capa al entrar cada sistema (solo con JS y sin reduced-motion; sin JS, todo está dibujado)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((es) => { for (const e of es) e.target.classList.toggle('is-in', e.isIntersecting); }, { threshold: 0.3 });
    for (const a of document.querySelectorAll('.sys')) { a.classList.add('can-anim'); io.observe(a); }
  }
</script>
</body>
</html>
`;
}
