// F3 · header adaptativo. Base: mecanismo geo + wipe medido en F2 Presentation (copiado aquí; el original no se toca).
//   geo   la superficie bajo la píldora se lee en el propio evento `scroll` (antes de pintar) → mismo frame
//   wipe  el borde de la sección atraviesa la píldora ligado al scroll: una copia decorativa recortada por el borde
// Nuevo en F3: indicador de sección (sustituye a la línea pequeña).
//   route       A · ruta técnica: trayectoria con nodos (uno por sección) y progreso continuo ligado al scroll
//   mark        B · isotipo activo: la marca oficial se traslada al link activo; al llegar, sus barras dan un paso por su eje
//   coords      C · coordenadas: número, nombre y posición (%) de la sección
//   route-mark  A+B · la marca recorre la ruta de forma continua
// El estado del indicador vive en variables CSS del .pill, que el clon del wipe hereda: nunca se desincronizan.
import { BARS } from '../../f2-exploration/field/src/paths.gen.js';

const ISO = `<svg viewBox="0 0 567 739" fill="currentColor">${BARS.map((b) => `<path d="${b.d}"/>`).join('')}</svg>`;
const SECTIONS = [['top', 'Inicio'], ['servicios', 'Servicios'], ['metodo', 'Método'], ['sistemas', 'Sistemas'], ['contacto', 'Contacto']];

export function initHeader({ indicator = 'route-mark', debug = false } = {}) {
  const header = document.querySelector('[data-nav-root]');
  const pill = header.querySelector('[data-pill]');
  const linksBox = pill.querySelector('.nav-links');
  const links = [...linksBox.querySelectorAll('a[href^="#"]')];
  const sections = [...document.querySelectorAll('[data-surface]')].filter((s) => !s.parentElement.closest('[data-surface]'));
  const cleanup = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); cleanup.push(() => t.removeEventListener(e, f, o)); };
  let menuOpen = false;

  // ── indicador: se construye antes de clonar la píldora para el wipe ──
  const ind = document.createElement('span');
  ind.className = 'ind'; ind.dataset.kind = indicator; ind.setAttribute('aria-hidden', 'true');
  const hasRoute = indicator === 'route' || indicator === 'route-mark', hasMark = indicator === 'mark' || indicator === 'route-mark';
  if (hasRoute) ind.innerHTML += `<span class="route"><i></i>${'<b></b>'.repeat(4)}${indicator === 'route-mark' ? `<span class="imark">${ISO}</span>` : ''}</span>`;
  if (indicator === 'mark') ind.innerHTML += `<span class="imark">${ISO}</span>`;
  linksBox.append(ind);
  const mob = document.createElement('span');
  mob.className = 'ind-m'; mob.setAttribute('aria-hidden', 'true');
  mob.innerHTML = hasRoute ? `<span class="route"><i></i>${'<b></b>'.repeat(4)}${indicator === 'route-mark' ? `<span class="imark">${ISO}</span>` : ''}</span><span data-name></span>`
    : indicator === 'mark' ? `<span class="imark">${ISO}</span><span data-name></span>` : `<b data-num></b><span data-name></span>`;
  pill.querySelector('.nav-cta').before(mob);
  if (indicator === 'coords') {
    const c = document.createElement('span'); c.className = 'coords'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<b data-num></b><i>/05</i><span data-name></span><em data-pct></em>';
    pill.querySelector('.nav-mark').after(c);
  }
  // nodos de la ruta móvil en posiciones fijas (pista de 64 px)
  mob.querySelectorAll('.route b').forEach((b, i) => (b.style.left = `${(i * 64) / 3}px`));

  // ── clon decorativo para el wipe ──
  const clone = pill.cloneNode(true);
  clone.removeAttribute('data-pill'); clone.classList.add('pill-clone'); clone.setAttribute('aria-hidden', 'true'); clone.inert = true;
  clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  pill.append(clone);
  const all = (sel) => pill.querySelectorAll(sel);                        // original + clon
  const setText = (sel, txt) => all(sel).forEach((n) => { if (n.textContent !== txt) n.textContent = txt; });
  const set = (el, v) => { if (el.dataset.v !== v) el.dataset.v = v; };

  // ── geometría (solo al cambiar el layout) ──
  let geo = [], pTop = 0, pBot = 0, lastY = scrollY, X = [0, 0, 0, 0], active = -1;
  const measure = () => {
    const y = scrollY;
    geo = sections.map((s) => { const r = s.getBoundingClientRect(); return { top: r.top + y, bottom: r.bottom + y, v: s.dataset.surface, id: s.id }; });
    pTop = header.offsetTop + pill.offsetTop; pBot = pTop + pill.offsetHeight;
    X = links.map((a) => a.offsetLeft + a.offsetWidth / 2);                    // centros de los links dentro de .nav-links
    pill.style.setProperty('--x0', `${X[0]}px`); pill.style.setProperty('--x3', `${X[3]}px`);
    all('.nav-links .route b').forEach((b, i) => (b.style.left = `${X[i % 4] - X[0]}px`));
  };
  const at = (y) => { let hit = geo[0]; for (const g of geo) { if (g.top <= y) hit = g; else break; } return hit; };
  const secIndex = (id) => { const i = SECTIONS.findIndex(([s]) => s === id); return i < 0 ? 4 : i; };   // el footer cuenta como Contacto

  const update = () => {
    const y = scrollY;
    // wipe (variante cromática)
    const a = at(y + pTop), b = at(y + pBot - .5);
    if (!menuOpen) set(pill, a.v);
    if (a.v !== b.v) { set(clone, b.v); clone.style.setProperty('--cut', `${Math.max(0, b.top - y - pTop)}px`); clone.classList.add('on'); }
    else clone.classList.remove('on');
    // sección y progreso dentro de ella (en la línea media de la píldora)
    const mid = y + (pTop + pBot) / 2, cur = at(mid), k = secIndex(cur.id);
    const s = Math.min(1, Math.max(0, (mid - cur.top) / Math.max(1, cur.bottom - cur.top)));
    links.forEach((l, i) => { const is = i === k - 1; if (is !== (l.getAttribute('aria-current') === 'true')) is ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); });
    // ruta: 0 en el hero; avanza entre nodos con el scroll; Contacto y footer = final
    const fill = k === 0 ? 0 : k >= 4 ? 1 : (k - 1 + s) / 3;
    pill.style.setProperty('--fill', fill.toFixed(4));
    pill.style.setProperty('--rx', `${(fill * (X[3] - X[0])).toFixed(1)}px`);           // relativo a la ruta, que ya empieza en x0
    pill.style.setProperty('--rmx', `${(fill * 64).toFixed(1)}px`);
    all('.route b').forEach((n, i) => n.classList.toggle('on', k >= 1 && (i % 4) <= k - 1));
    // isotipo activo
    if (k !== active) {
      pill.style.setProperty('--mx', `${k >= 1 ? links[k - 1].offsetLeft : X[0]}px`);
      pill.style.setProperty('--mo', k >= 1 ? '1' : '0');
      if (active !== -1 && indicator === 'mark') { all('.imark').forEach((m) => m.classList.add('step')); setTimeout(() => all('.imark').forEach((m) => m.classList.remove('step')), 240); }
      active = k;
    }
    // coordenadas y etiqueta móvil
    setText('[data-num]', String(k + 1).padStart(2, '0'));
    setText('[data-name]', SECTIONS[k][1]);
    setText('[data-pct]', `${Math.round(s * 100)}%`);
    hide(y);
    if (debug) dbg(mid - y);
  };

  // ── móvil: oculta al bajar, aparece al subir (estructura aprobada) ──
  const mobile = matchMedia('(max-width: 767px)');
  const hide = (y) => {
    if (!mobile.matches || menuOpen) { header.classList.remove('is-hidden'); lastY = y; return; }
    if (y > lastY + 4 && y > 80) header.classList.add('is-hidden');
    else if (y < lastY - 4) header.classList.remove('is-hidden');
    lastY = y;
  };

  measure(); update();
  on(window, 'scroll', update, { passive: true });
  on(window, 'resize', () => { measure(); update(); });
  const ro = new ResizeObserver(() => { measure(); update(); });
  sections.forEach((s) => ro.observe(s)); ro.observe(linksBox); cleanup.push(() => ro.disconnect());
  document.fonts?.ready.then(() => { measure(); update(); });

  // ── overlay móvil: inert en el resto, Escape, devolución del foco ──
  const toggle = pill.querySelector('.nav-toggle'), menu = document.getElementById(toggle?.getAttribute('aria-controls'));
  if (toggle && menu) {
    const rest = [...document.body.children].filter((n) => n !== header && n !== menu && n.tagName !== 'SCRIPT');
    const close = (focus = true) => { menuOpen = false; menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = 'Menú'; rest.forEach((n) => (n.inert = false)); update(); if (focus) toggle.focus(); };
    on(toggle, 'click', () => {
      if (menuOpen) return close();
      set(pill, 'ink'); clone.classList.remove('on'); menuOpen = true; menu.hidden = false; toggle.setAttribute('aria-expanded', 'true'); toggle.textContent = 'Cerrar';
      rest.forEach((n) => (n.inert = true)); header.classList.remove('is-hidden'); menu.querySelector('a')?.focus();
    });
    on(menu, 'click', (e) => { if (e.target.closest('a')) close(false); });
    on(document, 'keydown', (e) => { if (e.key === 'Escape' && menuOpen) close(); });
  }

  let line = null;
  function dbg(midV) { if (!line) { line = document.createElement('div'); line.className = 'nav-debug-line'; document.body.append(line); } line.style.top = `${midV}px`; }

  return { pill, clone, indicator, destroy: () => cleanup.forEach((f) => f()) };
}
