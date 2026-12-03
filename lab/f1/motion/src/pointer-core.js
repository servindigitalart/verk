// F1.3 · núcleo del cursor acompañante e imanes (doc 22 §13.2). Lo comparten las dos implementaciones;
// solo cambia el animador (Motion o spring propio). Interacción funcional: no sigue la regla de 45°.
export function initPointer(anim) {
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!fine || reduced) return { cleanup() {}, active: false, reason: !fine ? 'táctil / sin hover' : 'prefers-reduced-motion' };

  const cur = document.createElement('div');
  cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true');
  cur.innerHTML = '<i></i><span></span>';
  document.body.append(cur);
  const label = cur.lastChild;
  const magnets = [...document.querySelectorAll('[data-magnet]')];
  const active = new Set();
  let shown = false;

  const onMove = (e) => {
    const t = e.target instanceof Element ? e.target : null;
    const act = t?.closest('[data-cursor]');
    const hide = !act && (t?.closest('[data-cursor-hide]') || t?.closest('p, h1, h2, h3, li, dd'));
    cur.classList.toggle('is-hidden', !!hide);
    cur.classList.toggle('has-label', !!act);
    if (act) label.textContent = act.dataset.cursor;
    cur.dataset.surface = t?.closest('[data-surface]')?.dataset.surface ?? 'cream';
    if (!shown) { shown = true; anim.jump(cur, e.clientX, e.clientY); cur.classList.add('is-on'); }
    anim.follow(cur, e.clientX, e.clientY);
    // imanes: ≤ 6 px hacia el puntero (doc 21 §12)
    for (const m of magnets) {
      const r = m.getBoundingClientRect(), pad = 24;
      const inside = e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
      if (inside) {
        const dx = Math.max(-6, Math.min(6, (e.clientX - (r.left + r.width / 2)) * 0.2));
        const dy = Math.max(-6, Math.min(6, (e.clientY - (r.top + r.height / 2)) * 0.3));
        anim.magnet(m, dx, dy); active.add(m);
      } else if (active.has(m)) { anim.magnet(m, 0, 0); active.delete(m); }
    }
  };
  const onLeave = () => { cur.classList.remove('is-on'); shown = false; for (const m of active) anim.magnet(m, 0, 0); active.clear(); };
  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  return {
    active: true,
    cleanup() {
      removeEventListener('pointermove', onMove); document.documentElement.removeEventListener('pointerleave', onLeave);
      anim.stop?.(); cur.remove(); for (const m of magnets) m.style.transform = '';
    },
  };
}
