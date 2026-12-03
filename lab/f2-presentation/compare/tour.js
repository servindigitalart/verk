// F2 · presentación · recorrido sintético idéntico para ambas finalistas (mismos tiempos, mismo trazo de cursor).
// Opera sobre la ventana de un iframe del mismo origen: eventos pointermove sintéticos + scrollTo por frame.
export const PHASES = [
  { id: 'entrada', label: 'Aparición del isotipo (1-2-3 por su eje)', ms: 1600 },
  { id: 'continuo', label: 'Movimiento continuo, sin interacción', ms: 3000 },
  { id: 'cursor', label: 'Respuesta al cursor (pasa sobre la marca y sobre el H1)', ms: 5500 },
  { id: 'salida', label: 'Scroll hacia abajo: salida del isotipo', ms: 2600 },
  { id: 'vuelta', label: 'Scroll de vuelta: reaparición ligada al scroll', ms: 2400 },
];
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// Trazo del cursor en fracciones del viewport: cruza el H1, rodea la marca y la atraviesa
export const cursorAt = (t) => ({ x: .5 + .3 * Math.sin(t * 2 * Math.PI * 1.1), y: .42 + .26 * Math.sin(t * 2 * Math.PI * 1.7 + .6) });

export function step(win, phase, t) {
  const W = win.innerWidth, H = win.innerHeight;
  const move = (fx, fy) => win.dispatchEvent(new win.PointerEvent('pointermove', { clientX: fx * W, clientY: fy * H, bubbles: true }));
  if (phase === 'entrada' && t === 0) { win.scrollTo(0, 0); move(-1, -1); win.__replay?.(); }
  if (phase === 'continuo') move(-1, -1);
  if (phase === 'cursor') { const c = cursorAt(t); move(c.x, c.y); }
  if (phase === 'salida') { move(-1, -1); win.scrollTo(0, ease(t) * H * .75); }
  if (phase === 'vuelta') win.scrollTo(0, (1 - ease(t)) * H * .75);
}

// Ejecuta el recorrido en varias ventanas a la vez; onPhase recibe la fase actual
export function run(wins, onPhase) {
  let i = 0, t0 = performance.now(), stop = false;
  const tick = (now) => {
    if (stop) return;
    const ph = PHASES[i], t = Math.min(1, (now - t0) / ph.ms);
    if (t === 0 || now === t0) onPhase?.(ph, i);
    wins.forEach((w) => step(w, ph.id, t));
    if (t >= 1) { i++; t0 = now; if (i >= PHASES.length) return onPhase?.(null); onPhase?.(PHASES[i], i); wins.forEach((w) => step(w, PHASES[i].id, 0)); }
    requestAnimationFrame(tick);
  };
  onPhase?.(PHASES[0], 0); wins.forEach((w) => step(w, 'entrada', 0));
  requestAnimationFrame(tick);
  return () => { stop = true; };
}
