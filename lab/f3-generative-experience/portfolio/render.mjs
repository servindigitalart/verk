// F3.2 · render estático de las dos propuestas de Sistemas (lo usa tools/build.mjs). Todo el contenido queda en el HTML:
// sin JS se lee completo; portfolio.js solo añade el visor, el panel de exploración y el iframe bajo demanda.
// Datos: lab/f1/systems/data.mjs (verificados en F1) + embed.json + assets/logos.json. Nada inventado:
//   · UX Analyzer no tiene logo → placa tipográfica marcada «logo pendiente ⏳»
//   · Los Fibos: estado «Operativo ⏳», contenido pendiente, sin vista en vivo ni enlace activo
//   · DocLink: sin enlace (URL pública pendiente)
//   · Capturas de producto: ninguna disponible ni autorizada → placeholder visible
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export const plate = (s, { big = false } = {}) => {
  const l = s.logoOpt;
  if (!l) return `<div class="plate plate-none"><span class="pn-name">${esc(s.name)}</span><span class="pn-note">Logo pendiente ⏳</span></div>`;
  return `<div class="plate plate-${l.kind}" style="--plate:${l.plate}"><img src="${l.src}" width="${l.w}" height="${l.h}" alt="Logo de ${esc(s.name)}" loading="lazy" decoding="async"${big ? '' : ''}></div>`;
};
export const state = (s) => `<span class="st" data-state="${s.state}"><i aria-hidden="true"></i>${esc(s.stateLabel)}${s.statePending ? ' ⏳' : ''}</span>`;
const cap = (s) => esc(s.cap.join(' · '));
const counts = (D) => {
  const c = {}; for (const s of D) c[s.state] = (c[s.state] ?? 0) + 1;
  return `${D.length} sistemas · ${c.op ?? 0} operativos (1 ⏳) · ${c.evo ?? 0} en evolución · ${c.inv ?? 0} en investigación · ${c.dev ?? 0} en desarrollo activo`;
};
const head = (D, n) => `<header class="pf-head"><p class="label muted">04 · Sistemas · propuesta ${n}</p><h2 class="h2" id="t-sys">Sistemas.</h2><p class="pf-count label muted">${counts(D)}</p></header>`;
const layers = (s) => `<ol class="layers">${s.layers.map(([k, v], i) => `<li><span class="ly-n">${String(i + 1).padStart(2, '0')}</span><span class="ly-k">${esc(k)}</span><span class="ly-v">${esc(v)}</span></li>`).join('')}</ol>`;

// ── Propuesta 1 · Índice editorial asimétrico: lista tipográfica + visor fijo del sistema activo ──
export function renderIndex(D) {
  const rows = D.map((s, i) => `
      <li class="ix-row" data-id="${s.id}"><button class="ix-btn" type="button" data-open="${s.id}" aria-haspopup="dialog"${i === 0 ? ' aria-current="true"' : ''}>
        <span class="ix-id label">${s.id}</span><span class="ix-name">${esc(s.name)}</span><span class="ix-cap label">${cap(s)}</span>${state(s)}
      </button></li>`).join('');
  const cards = D.map((s, i) => `
      <article class="ix-card" data-id="${s.id}"${i === 0 ? '' : ' hidden'} aria-label="${esc(s.name)}">
        ${plate(s, { big: true })}
        <p class="ix-glosa">${esc(s.title ?? s.glosa)}${s.pending ? ' <span class="label">⏳ contenido pendiente</span>' : ''}</p>
        ${layers(s)}
        <p class="ix-act"><span class="label muted">${s.id} · ${cap(s)}</span><span class="label">Explorar →</span></p>
      </article>`).join('');
  return `<div class="pf pf-index" data-pf="index">
    ${head(D, '1 · índice')}
    <ol class="ix-list">${rows}
    </ol>
    <aside class="ix-viewer" aria-label="Vista del sistema activo">${cards}
    </aside>
  </div>`;
}

// ── Propuesta 2 · Colección: mosaico editorial con cambios de escala (orden SIS-01→10 intacto) ──
// Las piezas grandes son las que tienen recursos reales que mostrar (Sonoro: producto vivo embebible;
// CleanSolarAus: su tarjeta Open Graph). El resto, medianas y pequeñas.
const SIZE = { 'SIS-01': 'xl', 'SIS-02': 'm', 'SIS-03': 'm', 'SIS-04': 's', 'SIS-05': 'xw', 'SIS-06': 's', 'SIS-07': 's', 'SIS-08': 's', 'SIS-09': 's', 'SIS-10': 'band' };
export function renderCollection(D) {
  const tiles = D.map((s) => `
      <li class="co-tile co-${SIZE[s.id] ?? 's'}" data-id="${s.id}"><button class="co-btn" type="button" data-open="${s.id}" aria-haspopup="dialog">
        ${s.logoOpt?.preview && SIZE[s.id] === 'xw' ? `<div class="co-media">${plate(s)}<img class="co-prev" src="${s.logoOpt.preview.src}" width="${s.logoOpt.preview.w}" height="${s.logoOpt.preview.h}" alt="${esc(s.logoOpt.preview.label)} de ${esc(s.name)}" loading="lazy" decoding="async"></div>` : plate(s)}
        <span class="co-cap"><span class="ix-id label">${s.id}</span><span class="co-name">${esc(s.name)}</span><span class="ix-cap label">${cap(s)}</span>${state(s)}</span>
        <span class="co-glosa">${esc(s.glosa)}</span>
        <span class="co-go label" aria-hidden="true">Explorar →</span>
      </button></li>`).join('');
  return `<div class="pf pf-coll" data-pf="collection">
    ${head(D, '2 · colección')}
    <ul class="co-grid">${tiles}
    </ul>
  </div>`;
}

// Datos para el panel de exploración (JSON en la página; se lee una vez)
export const renderData = (D, embed) => `<script type="application/json" id="sys-data">${JSON.stringify({ checked: embed.comprobado, systems: D }).replace(/</g, '\\u003c')}</script>`;
