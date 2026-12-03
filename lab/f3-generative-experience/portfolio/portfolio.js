// F3.2 · interacción del portfolio (mejora progresiva: el contenido ya está en el HTML).
//   · Índice: el visor sigue al hover y al foco del teclado (sin abrir nada).
//   · Panel de exploración: <dialog> nativo (foco atrapado, Escape, devolución del foco). Pestañas accesibles:
//       Vista · Arquitectura · En vivo. «Ampliar» lleva el panel a pantalla completa.
//   · En vivo: un iframe SOLO cuando el usuario lo pide y SOLO si el sitio permite embeberse (embed.json, comprobado).
//     Nunca hay más de un iframe; se destruye al cerrar o cambiar de sistema.
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function initPortfolio(root = document) {
  const dataEl = document.getElementById('sys-data');
  if (!dataEl) return null;
  const { checked, systems } = JSON.parse(dataEl.textContent);
  const byId = Object.fromEntries(systems.map((s) => [s.id, s]));
  const metrics = (window.__pf = { opened: [], iframeLoads: [] });

  // ── visor del índice ──
  for (const pf of root.querySelectorAll('[data-pf="index"]')) {
    const show = (id) => {
      pf.querySelectorAll('.ix-card').forEach((c) => (c.hidden = c.dataset.id !== id));
      pf.querySelectorAll('.ix-btn').forEach((b) => (b.dataset.open === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    };
    pf.addEventListener('pointerover', (e) => { const b = e.target.closest('.ix-btn'); if (b) show(b.dataset.open); });
    pf.addEventListener('focusin', (e) => { const b = e.target.closest('.ix-btn'); if (b) show(b.dataset.open); });
  }

  // ── panel ──
  const dlg = document.createElement('dialog');
  dlg.className = 'sys-panel'; dlg.setAttribute('aria-labelledby', 'sp-title');
  document.body.append(dlg);
  let current = null, lastTrigger = null;
  const plateHTML = (s) => s.logoOpt
    ? `<div class="plate plate-${s.logoOpt.kind}" style="--plate:${s.logoOpt.plate}"><img src="${s.logoOpt.src}" width="${s.logoOpt.w}" height="${s.logoOpt.h}" alt="Logo de ${esc(s.name)}"></div>`
    : `<div class="plate plate-none"><span class="pn-name">${esc(s.name)}</span><span class="pn-note">Logo pendiente ⏳</span></div>`;
  const live = (s) => {
    if (!s.url) return `<p class="sp-msg">${esc(s.urlNote ?? 'Sin URL pública verificada.')}</p>`;
    if (s.embed?.hold) return `<p class="sp-msg">${esc(s.embed.hold)}.</p>`;
    if (!s.embed?.embeddable) return `<p class="sp-msg">Este sitio no permite embeberse (<code>${esc(s.embed?.header ?? 'política desconocida')}</code>, comprobado el ${esc(checked)}). Ábrelo en una pestaña nueva.</p>${link(s)}`;
    return `<div class="sp-browser"><div class="sp-url label"><span>${esc(s.url.replace(/^https?:\/\//, ''))}</span>${link(s, true)}</div><div class="sp-frame" data-src="${esc(s.url)}"><button class="sp-load" type="button">Cargar el sitio en vivo</button><p class="label muted">Se carga solo al pedirlo · ${esc(s.embed.header)}</p></div></div>`;
  };
  const link = (s, compact = false) => {
    if (!s.url) return '';
    if (s.pending) return `<span class="label">${esc(s.url.replace(/^https?:\/\//, ''))} · ${esc(s.urlNote ?? '⏳')}</span>`;
    return `<a class="${compact ? 'sp-ext label' : 'btn btn-lime'}" href="${esc(s.url)}" target="_blank" rel="noopener">Abrir sitio ↗</a>`;
  };
  const render = (s) => `
    <div class="sp-top">
      <p class="label"><span>${s.id}</span> · <span>${esc(s.cap.join(' · '))}</span> · <span class="st" data-state="${s.state}"><i aria-hidden="true"></i>${esc(s.stateLabel)}${s.statePending ? ' ⏳' : ''}</span></p>
      <div class="sp-tools"><button class="sp-wide label" type="button" aria-pressed="false">Ampliar</button><button class="sp-close label" type="button">Cerrar</button></div>
    </div>
    <h2 class="sp-title" id="sp-title">${esc(s.name)}</h2>
    <div class="sp-body">
      <div class="sp-stage">
        <div class="sp-tabs" role="tablist" aria-label="Vistas de ${esc(s.name)}">
          ${['Vista', 'Arquitectura', 'En vivo'].map((t, i) => `<button role="tab" id="sp-t${i}" aria-controls="sp-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" type="button">${t}</button>`).join('')}
        </div>
        <div class="sp-pane" role="tabpanel" id="sp-p0" aria-labelledby="sp-t0" tabindex="0">
          ${plateHTML(s)}
          ${s.logoOpt?.preview ? `<figure class="sp-prev"><img src="${s.logoOpt.preview.src}" width="${s.logoOpt.preview.w}" height="${s.logoOpt.preview.h}" alt="${esc(s.logoOpt.preview.label)} de ${esc(s.name)}"><figcaption class="label muted">${esc(s.logoOpt.preview.label)}</figcaption></figure>`
            : `<div class="sp-shot-pending"><span class="label">Captura del producto pendiente ⏳</span><span class="label muted">No hay capturas en el proyecto y su captura no está autorizada todavía.</span></div>`}
        </div>
        <div class="sp-pane" role="tabpanel" id="sp-p1" aria-labelledby="sp-t1" tabindex="0" hidden>
          <ol class="layers">${s.layers.map(([k, v], i) => `<li><span class="ly-n">${String(i + 1).padStart(2, '0')}</span><span class="ly-k">${esc(k)}</span><span class="ly-v">${esc(v)}</span></li>`).join('')}</ol>
          <p class="sp-tech"><span class="label muted">Stack</span> ${esc(s.tech)}</p>
        </div>
        <div class="sp-pane" role="tabpanel" id="sp-p2" aria-labelledby="sp-t2" tabindex="0" hidden>${live(s)}</div>
      </div>
      <div class="sp-text">
        ${s.title ? `<p class="sp-lead">${esc(s.title)}</p>` : ''}
        <p class="sp-glosa">${esc(s.glosa)}</p>
        <p>${esc(s.system)}</p>
        ${s.pending ? '<p class="label">⏳ Contenido pendiente de aprobación (doc 22 §9.4.3)</p>' : ''}
        <p class="sp-links">${link(s)}</p>
      </div>
    </div>`;

  const selectTab = (i) => {
    dlg.querySelectorAll('[role=tab]').forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    dlg.querySelectorAll('[role=tabpanel]').forEach((p, k) => (p.hidden = k !== i));
  };
  const open = (id, trigger) => {
    const t0 = performance.now();
    current = byId[id]; lastTrigger = trigger;
    dlg.innerHTML = render(current);
    dlg.classList.remove('wide');
    dlg.showModal();
    requestAnimationFrame(() => metrics.opened.push({ id, ms: +(performance.now() - t0).toFixed(1) }));
  };
  const close = () => { dlg.close(); };
  dlg.addEventListener('close', () => { dlg.innerHTML = ''; current = null; lastTrigger?.focus(); });   // el iframe, si lo hay, se destruye
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) return close();                                                             // clic en el fondo
    if (e.target.closest('.sp-close')) return close();
    const w = e.target.closest('.sp-wide');
    if (w) { const on = dlg.classList.toggle('wide'); w.setAttribute('aria-pressed', String(on)); w.textContent = on ? 'Reducir' : 'Ampliar'; return; }
    const tab = e.target.closest('[role=tab]');
    if (tab) return selectTab([...dlg.querySelectorAll('[role=tab]')].indexOf(tab));
    const load = e.target.closest('.sp-load');
    if (load) {
      const box = load.parentElement, t0 = performance.now();
      const f = document.createElement('iframe');
      f.src = box.dataset.src; f.title = `${current.name} en vivo`; f.loading = 'eager';
      f.referrerPolicy = 'no-referrer'; f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
      f.addEventListener('load', () => metrics.iframeLoads.push({ id: current?.id, ms: +(performance.now() - t0).toFixed(0) }), { once: true });
      box.replaceChildren(f);
    }
  });
  dlg.addEventListener('keydown', (e) => {
    const tab = e.target.closest('[role=tab]'); if (!tab) return;
    const tabs = [...dlg.querySelectorAll('[role=tab]')], i = tabs.indexOf(tab);
    const n = e.key === 'ArrowRight' ? (i + 1) % 3 : e.key === 'ArrowLeft' ? (i + 2) % 3 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : -1;
    if (n >= 0) { e.preventDefault(); selectTab(n); tabs[n].focus(); }
  });
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b && !dlg.open) open(b.dataset.open, b); });
  return { open, close, systems };
}
