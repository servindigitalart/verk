// F1 · cargador diferido de la escultura (equivale a la parte de site.ts que decide póster o escena).
// El póster está en el HTML desde el primer frame; esto solo decide si se sustituye por la escena viva.
// Parámetros de laboratorio: ?r=three|webgl2|poster · ?force=1 (ignora el nivel de dispositivo)
// · ?view=front&flat=1 (prueba de fidelidad) · ?color=split|ink · ?perf=1
const q = new URLSearchParams(location.search);
const R = q.get('r') ?? document.documentElement.dataset.renderer ?? 'three';
const box = document.querySelector('[data-sculpture]');
const out = (window.__sculpt = { renderer: R, reason: null, t: {} });

function eligible() {
  if (R === 'poster') return 'forzado: póster';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'prefers-reduced-motion';
  if (navigator.connection?.saveData) return 'Save-Data';
  if (!document.createElement('canvas').getContext('webgl2')) return 'sin WebGL2';
  if (!q.has('force') && ((navigator.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) < 4)) return 'nivel de dispositivo bajo';
  return null;
}
const idle = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 200));
const whenVisible = (el, fn) => {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fn(); } });
  io.observe(el);
};

async function start() {
  out.t.importStart = performance.now();
  const canvas = document.createElement('canvas');
  canvas.className = 'sculpture-canvas'; canvas.setAttribute('aria-hidden', 'true');
  box.append(canvas);
  try {
    const { mount } = await import(`../sculpture/dist/${R}.js`);
    out.t.imported = performance.now();
    const ctl = mount(canvas, {
      front: q.get('view') === 'front', flat: q.has('flat'), color: q.get('color'),
      bevel: q.has('bevel') ? +q.get('bevel') : undefined,
      scrollEl: box.closest('[data-scroll-host]') ?? box, pointerEl: box.closest('[data-pointer-host]') ?? box,
      continuous: q.has('perf'), timing: q.has('perf') ? [] : null,
      onLost: () => box.classList.remove('is-live'),
      onProgress: (p) => box.style.setProperty('--explode', p.toFixed(3)),
    });
    out.ctl = ctl;
    requestAnimationFrame(() => requestAnimationFrame(() => { out.t.firstFrame = performance.now(); box.classList.add('is-live'); }));
    addEventListener('pagehide', () => ctl.dispose(), { once: true });
  } catch (e) {
    out.reason = 'error: ' + e.message; canvas.remove(); // el póster se queda
  }
}

if (q.get('view') === 'front') box.style.aspectRatio = '567 / 739'; // encuadre exacto del viewBox oficial
out.reason = eligible();
box.dataset.mode = out.reason ? 'poster' : 'live';
if (!out.reason) {
  const go = () => idle(() => whenVisible(box, start));
  document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
}
