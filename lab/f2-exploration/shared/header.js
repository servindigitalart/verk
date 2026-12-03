// F2 · header adaptativo. Un solo módulo con tres arquitecturas de detección para poder medirlas igual:
//   geo     (propuesta) geometría de scroll: lee la superficie bajo la píldora en el propio evento `scroll`,
//           que el navegador entrega una vez por frame antes de pintar → el cambio cae en el mismo frame.
//   io-mid  réplica exacta de src/scripts/nav-theme.ts (producción): IO con la línea a media pantalla + retención de 5.8 s.
//   io-band réplica exacta de lab/f1/sequence (F1): IO con rootMargin '-30px 0px -96% 0px'.
// Presentación (solo geo): fade = cambio de color de 140 ms al cruzar el borde el centro de la píldora;
//                          wipe = el borde de la sección atraviesa la píldora, ligado al scroll y sin duración.
export function initHeader({ mode = 'geo', fx = 'fade', debug = false, hold = 5800 } = {}) {
  const header = document.querySelector('[data-nav-root]');
  const pill = header.querySelector('[data-pill]');
  const links = [...header.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = [...document.querySelectorAll('[data-surface]')].filter((s) => !s.parentElement.closest('[data-surface]'));
  const cleanup = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); cleanup.push(() => t.removeEventListener(e, f, o)); };
  const set = (el, v) => { if (el.dataset.v !== v) el.dataset.v = v; };
  let menuOpen = false, box = null, line = null;
  const variant = (v) => { if (!menuOpen) set(pill, v); dbg(); };

  // ── Clon decorativo para wipe: misma maquetación, aria-hidden + inert, sin eventos ──
  let clone = null;
  if (mode === 'geo' && fx === 'wipe') {
    clone = pill.cloneNode(true);
    clone.removeAttribute('data-pill'); clone.classList.add('pill-clone');
    clone.setAttribute('aria-hidden', 'true'); clone.inert = true;
    clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    pill.append(clone);
    pill.style.setProperty('--nav-dur', '0ms');
  }
  if (mode !== 'geo') pill.style.setProperty('--nav-dur', '200ms'); // como en producción y F1

  // ── geo: geometría del documento, medida solo al cambiar el layout ──
  let geo = [], pTop = 0, pBot = 0, lastY = scrollY;
  const measure = () => {
    const y = scrollY;
    geo = sections.map((s) => { const r = s.getBoundingClientRect(); return { top: r.top + y, bottom: r.bottom + y, v: s.dataset.surface, id: s.id }; });
    // offsetTop de un fixed es relativo al viewport y no le afecta el transform de ocultación
    pTop = header.offsetTop + pill.offsetTop; pBot = pTop + pill.offsetHeight;
  };
  // Sección que contiene la y del documento. En un hueco sin superficie se queda la última que empezó arriba.
  const at = (y) => { let hit = geo[0]; for (const g of geo) { if (g.top <= y) hit = g; else break; } return hit; };
  const update = () => {
    const y = scrollY;
    if (clone) {
      const a = at(y + pTop), b = at(y + pBot - 0.5);
      variant(a.v);
      if (a.v !== b.v) { set(clone, b.v); clone.style.setProperty('--cut', `${Math.max(0, b.top - y - pTop)}px`); clone.classList.add('on'); }
      else clone.classList.remove('on');
    } else variant(at(y + (pTop + pBot) / 2).v);
    const cur = at(y + (pTop + pBot) / 2).id;
    for (const a of links) { const is = a.hash === `#${cur}`; if (is !== (a.getAttribute('aria-current') === 'true')) is ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }
    hide(y);
  };

  // ── Móvil: se oculta al bajar y aparece al subir (estructura aprobada) ──
  const mobile = matchMedia('(max-width: 767px)');
  const hide = (y) => {
    if (!mobile.matches || menuOpen) { header.classList.remove('is-hidden'); lastY = y; return; }
    if (y > lastY + 4 && y > 80) header.classList.add('is-hidden');
    else if (y < lastY - 4) header.classList.remove('is-hidden');
    lastY = y;
  };

  if (mode === 'geo') {
    measure(); update();
    on(window, 'scroll', update, { passive: true });
    on(window, 'resize', () => { measure(); update(); });
    const ro = new ResizeObserver(() => { measure(); update(); });
    sections.forEach((s) => ro.observe(s)); cleanup.push(() => ro.disconnect());
    document.fonts?.ready.then(() => { measure(); update(); });
  } else if (mode === 'io-mid') {
    // réplica de nav-theme.ts
    const dominant = () => { const mid = innerHeight / 2; for (const s of sections) { const r = s.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) return s.dataset.surface; } };
    variant(sections[0].dataset.surface);
    let paused = hold > 0;
    const t = setTimeout(() => { paused = false; const c = dominant(); if (c) variant(c); }, hold); cleanup.push(() => clearTimeout(t));
    const io = new IntersectionObserver((es) => { if (paused) return; for (const e of es) { if (!e.isIntersecting) continue; variant(e.target.dataset.surface); } }, { threshold: 0, rootMargin: '-50% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s)); cleanup.push(() => io.disconnect());
    on(window, 'scroll', () => hide(scrollY), { passive: true });
  } else if (mode === 'io-band') {
    // réplica de lab/f1/sequence: valor inicial fijo en el HTML ('cream')
    variant('cream');
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) variant(e.target.dataset.surface); }, { rootMargin: '-30px 0px -96% 0px' });
    sections.forEach((s) => io.observe(s)); cleanup.push(() => io.disconnect());
    on(window, 'scroll', () => hide(scrollY), { passive: true });
  }

  // ── Overlay móvil: inert en el resto, Escape, devolución del foco ──
  const toggle = header.querySelector('.nav-toggle'), menu = document.getElementById(toggle?.getAttribute('aria-controls'));
  if (toggle && menu) {
    const rest = [...document.body.children].filter((n) => n !== header && n !== menu && n.tagName !== 'SCRIPT');
    const close = (focus = true) => {
      menuOpen = false; menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); toggle.textContent = 'Menú';
      rest.forEach((n) => (n.inert = false)); mode === 'geo' ? update() : null; if (focus) toggle.focus();
    };
    on(toggle, 'click', () => {
      if (menuOpen) return close();
      set(pill, 'ink'); menuOpen = true; menu.hidden = false; toggle.setAttribute('aria-expanded', 'true'); toggle.textContent = 'Cerrar';
      rest.forEach((n) => (n.inert = true)); header.classList.remove('is-hidden'); menu.querySelector('a')?.focus();
    });
    on(menu, 'click', (e) => { if (e.target.closest('a')) close(false); });
    on(document, 'keydown', (e) => { if (e.key === 'Escape' && menuOpen) close(); });
  }

  // ── Depuración ──
  function dbg() {
    if (!debug) return;
    if (!box) {
      box = document.createElement('div'); box.className = 'nav-debug';
      line = document.createElement('div'); line.className = 'nav-debug-line'; document.body.append(line, box);
    }
    const t = header.offsetTop + pill.offsetTop, mid = t + pill.offsetHeight / 2;
    line.style.top = `${mid}px`;
    const under = document.elementsFromPoint(innerWidth / 2, mid).find((n) => !header.contains(n) && n.closest('[data-surface]'))?.closest('[data-surface]')?.dataset.surface;
    box.textContent = `modo ${mode}${mode === 'geo' ? ' · ' + fx : ''}\nsuperficie bajo la píldora: ${under}\nvariante aplicada:         ${pill.dataset.v}${under && !menuOpen && (pill.dataset.v === under || (['cream', 'cream-warm', 'violet'].includes(under) && ['cream', 'cream-warm', 'violet'].includes(pill.dataset.v))) ? '  ✓' : '  ✗'}`;
  }
  if (debug) { on(window, 'scroll', dbg, { passive: true }); dbg(); }

  return { pill, clone, sections, destroy: () => cleanup.forEach((f) => f()) };
}
