// F3 · orquestador común: lienzo, ciclo, marca, parámetros, composición halftone, pérdida de contexto y métricas.
// Contrato de una escena (variante): { name, fieldScale, async init(ctx, env), resize(ctx, env), frame(ctx, env, dt) → target RGBA }
//   El target devuelto es el «campo»: R = tono, GB = desplazamiento del material (en p), A = energía.
//   La composición halftone (core/glsl.js · COMPOSITE) es la misma para las tres: así se comparan en igualdad.
import { createGL } from './gl.js';
import { createMark } from './mark.js';
import { COMPOSITE } from './glsl.js';

export async function startField(scene, { host = document.querySelector('[data-field]'), params = {} } = {}) {
  const T = { start: performance.now() };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = new URLSearchParams(location.search);
  const P = {
    intensity: +(q.get('intensity') ?? params.intensity ?? 1), speed: +(q.get('speed') ?? params.speed ?? 1),
    cursor: +(q.get('cursor') ?? params.cursor ?? 1), mode: q.get('mode') ?? params.mode ?? 'interactive',
    dprCap: +(q.get('dprcap') ?? 1.5),                                         // tope de DPR (1.5 por defecto; ?dprcap=3 para medir sin tope)
  };
  const api = { scene: scene.name, sceneRef: scene, T, P, reason: null, state: { frames: 0, timing: [], scale: 1, gpu: null } };
  window.__f3 = api;
  const markEl = host.querySelector('.mark');
  const off = (why) => { api.reason = why; host.dataset.fieldOff = why; document.documentElement.classList.remove('mark-pending'); };
  if (navigator.connection?.saveData) return off('save-data');

  const canvas = document.createElement('canvas');
  canvas.className = 'field-canvas'; canvas.setAttribute('aria-hidden', 'true');
  const ctx = createGL(canvas);
  if (!ctx) return off('sin webgl2');
  if (!ctx.ext.colorFloat) return off('sin render targets float');
  host.prepend(canvas);
  api.ctx = ctx;

  const mark = createMark({ host, markEl, reduced });
  api.mark = mark;
  document.documentElement.classList.remove('mark-pending');
  const calmEls = host.dataset.calm ? [...document.querySelectorAll(host.dataset.calm)] : [];
  const env = { mark, P, reduced, time: 0, W: 1, H: 1, dpr: 1, aspect: 1, calm: new Float32Array(16), sdfTex: null, fieldW: 1, fieldH: 1 };
  let comp = null, ready = false;

  // ── inicialización (también tras restaurar el contexto) ──
  async function init() {
    ready = false;
    const t0 = performance.now();
    comp = await ctx.program(COMPOSITE);
    await scene.init(ctx, env);
    T.compiled = performance.now() - t0;
    resize();
    ready = true; dirty = true; wake();
  }
  function resize() {
    const r = host.getBoundingClientRect();
    env.W = Math.max(1, r.width); env.H = Math.max(1, r.height); env.aspect = env.W / env.H;
    env.dpr = Math.min(devicePixelRatio || 1, P.dprCap) * api.state.scale;
    canvas.width = Math.round(env.W * env.dpr); canvas.height = Math.round(env.H * env.dpr);
    const fs = scene.fieldScale ?? 1 / 3;                                        // el campo vive a ~1/3 de la resolución CSS
    env.fieldW = Math.max(16, Math.round(env.W * fs)); env.fieldH = Math.max(16, Math.round(env.H * fs));
    const s0 = performance.now();
    const sdf = mark.sdf();
    env.sdfTex?.tex && ctx.gl.deleteTexture(env.sdfTex.tex);
    env.sdfTex = ctx.texture(sdf.w, sdf.h, { format: 'RGBA16F', data: sdf.data });
    T.sdf = +(performance.now() - s0).toFixed(1);
    env.calm = mark.calm(calmEls);
    scene.resize(ctx, env);
    dirty = true;
  }
  // uniforms de la marca, comunes a escena y composición
  env.markU = () => ({ uSdf: env.sdfTex, uOff: mark.st.off, uPres: mark.st.pres, uAspect: env.aspect });

  // ── modo autónomo: un «visitante» sintético que recorre el hero y provoca ráfagas espaciadas ──
  let autoT = 0, nextBurst = 4;
  const tourEl = document.querySelector('[data-tour] .tour-cursor');   // solo laboratorio: hace visible el cursor sintético
  const autopilot = (dt) => {
    autoT += dt;
    const a = autoT * .23, x = env.aspect * (.55 + .28 * Math.sin(a * 1.3) + .08 * Math.sin(a * 3.1)), y = .5 + .3 * Math.sin(a * 1.9 + 1.2);
    mark.pointer(x, y, (Math.sin(autoT * .5) > -.35) ? 1 : 0);                    // presencia intermitente
    if (tourEl) { const r = host.getBoundingClientRect(); tourEl.style.translate = `${r.left + x * r.height}px ${r.top + (1 - y) * r.height}px`; }
    if (autoT > nextBurst) { mark.burst(x, y); nextBurst = autoT + 5.5 + 2 * Math.sin(autoT); }
  };

  // ── entradas ──
  const cleanup = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); cleanup.push(() => t.removeEventListener(e, f, o)); };
  on(window, 'pointermove', (e) => { if (P.mode !== 'auto') { mark.onPointerMove(e); wake(); } }, { passive: true });
  on(window, 'pointerdown', (e) => { if (P.mode !== 'auto' && !e.target.closest('button, a, input')) { mark.onPointerDown(e); wake(); } }, { passive: true });
  on(document.documentElement, 'pointerleave', () => mark.onLeave());
  on(window, 'scroll', () => { dirty = true; wake(); }, { passive: true });

  // ── ciclo: rAF solo con el campo visible, la pestaña activa y algo que animar (nunca permanente) ──
  let visible = true, paused = false, raf = 0, last = 0, dirty = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }); io.observe(host); cleanup.push(() => io.disconnect());
  on(document, 'visibilitychange', wake);
  const ro = new ResizeObserver(() => ready && resize()); ro.observe(host); cleanup.push(() => ro.disconnect());
  const live = () => !paused && !reduced;
  function wake() { if (!raf && ready && !ctx.lost && visible && !document.hidden && (live() || dirty)) raf = requestAnimationFrame(frame); }
  const slow = [];
  function frame(now) {
    raf = 0;
    const dt = last && now - last < 200 ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
    const t0 = performance.now();
    if (live()) { env.time += dt * P.speed; if (P.mode === 'auto') autopilot(dt); }
    const r = host.getBoundingClientRect();
    mark.update(live() ? dt : 0, Math.min(1, Math.max(0, -r.top / r.height)));
    api.state.gpu?.begin();
    const field = scene.frame(ctx, env, live() ? dt * P.speed : 0);
    ctx.draw(comp, {
      ...env.markU(), uField: field, uCell: 7.5 / env.H, uAniso: scene.aniso ?? 1.2, uLean: .5, uGap: 7 / env.H, uDpr: env.dpr, uRes: [canvas.width, canvas.height],
      uCalm: env.calm, uCalmSoft: 26 / env.H,
    });
    api.state.gpu?.end();
    api.state.timing.push(performance.now() - t0); if (api.state.timing.length > 600) api.state.timing.shift();
    api.state.frames++; dirty = false;
    if (!T.firstFrame) { T.firstFrame = performance.now(); host.dataset.fieldOn = ''; }
    if (api.restoreAt) { api.recovery_ms = +(performance.now() - api.restoreAt).toFixed(1); api.restoreAt = 0; }
    // resolución adaptativa de la composición: si el p90 del intervalo pasa de 20 ms, baja la escala (mín. 0.5)
    // una fase de calentamiento intencionada de la escena (p. ej. crecimiento de la reacción-difusión) no cuenta como «equipo lento»
    if (scene.warming?.()) slow.length = 0;
    else if (live()) { slow.push(now); if (slow.length > 61) slow.shift(); }
    if (live() && slow.length === 61 && api.state.scale > .5) {
      const iv = slow.slice(1).map((x, i) => x - slow[i]).sort((a, b) => a - b);
      if (iv[54] > 20) { api.state.scale = Math.max(.5, api.state.scale * .85); slow.length = 0; resize(); }
    }
    if (live()) wake();
  }

  // ── pérdida y restauración de contexto (simulaciones pierden su estado; se reinicia la escena) ──
  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); ctx.lost = true; cancelAnimationFrame(raf); raf = 0; host.dataset.fieldLost = ''; });
  on(canvas, 'webglcontextrestored', async () => { api.restoreAt = performance.now(); ctx.lost = false; delete host.dataset.fieldLost; ctx.reset(); await init(); });

  // ── API para controles, comparaciones y mediciones ──
  Object.assign(api, {
    set(o) { Object.assign(P, o); if ('mode' in o && o.mode !== 'auto') mark.onLeave(); dirty = true; wake(); },
    pause(v = !paused) { paused = v; dirty = true; wake(); return paused; },
    burst() { mark.burst(); wake(); },
    replay() { mark.replay(); scene.reset?.(ctx, env); dirty = true; wake(); },
    loseContext() { ctx.ext.lose?.loseContext(); },
    restoreContext() { ctx.ext.lose?.restoreContext(); },
    memory: () => ctx.memory() + (env.sdfTex?.bytes ?? 0),
    destroy() { cancelAnimationFrame(raf); cleanup.forEach((f) => f()); canvas.remove(); },
  });
  const pauseBtn = host.querySelector('.field-pause');
  if (pauseBtn) on(pauseBtn, 'click', () => { const p = api.pause(); pauseBtn.setAttribute('aria-pressed', String(p)); pauseBtn.textContent = p ? 'Reanudar' : 'Pausar'; });

  try { await init(); } catch (e) { console.error(e); return off('error: ' + e.message.split('\n')[0]); }
  T.ready = performance.now() - T.start;
  return api;
}
