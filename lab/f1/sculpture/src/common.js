// F1.2 · núcleo común de la escultura, compartido por A (three) y B (WebGL2).
// Geometría: extrusión de los paths OFICIALES de lab/brand/isotipo.svg (paths.gen.js).
// El contorno exterior es exactamente el path aplanado; el bisel se mete hacia dentro
// (offset −r → 0), así que la cara frontal vista de frente coincide con el SVG.
// Cámara: ortográfica y FIJA. Movimiento: solo traslación de cada barra sobre su eje de 45°.
import { BARS, VIEWBOX } from './paths.gen.js';

const [VW, VH] = VIEWBOX;
export const S = 2 / VH;                         // 739 u del SVG → 2 unidades de mundo
export const AXIS = [Math.SQRT1_2, Math.SQRT1_2]; // ↗ en coordenadas y-arriba (doc 21 §5: translate(d,−d) en SVG)
export const DEPTH = 0.3, BEVEL = 0.03, BEVEL_STEPS = 3, CURVE_SEG = 10;

// ── Paths → contornos ──
function parse(d) {
  const t = d.match(/[MCLZ]|-?\d*\.?\d+(?:e-?\d+)?/gi); const out = []; let c = null, i = 0, x = 0, y = 0;
  const n = () => +t[i++];
  while (i < t.length) {
    const cmd = t[i++];
    if (cmd === 'M') { c = []; out.push(c); x = n(); y = n(); c.push([x, y]); }
    else if (cmd === 'L') { x = n(); y = n(); c.push([x, y]); }
    else if (cmd === 'C') {
      const [x1, y1, x2, y2, x3, y3] = [n(), n(), n(), n(), n(), n()];
      for (let k = 1; k <= CURVE_SEG; k++) {
        const s = k / CURVE_SEG, u = 1 - s;
        c.push([u*u*u*x + 3*u*u*s*x1 + 3*u*s*s*x2 + s*s*s*x3, u*u*u*y + 3*u*u*s*y1 + 3*u*s*s*y2 + s*s*s*y3]);
      }
      x = x3; y = y3;
    } else if (cmd === 'Z') { /* cerrado implícito */ }
    else throw new Error('comando de path no soportado: ' + cmd);
  }
  return out;
}

function contour(d) {
  let p = parse(d)[0].map(([x, y]) => [(x - VW / 2) * S, -(y - VH / 2) * S]);
  p = p.filter((q, k) => { const r = p[(k + 1) % p.length]; return Math.hypot(q[0] - r[0], q[1] - r[1]) > 1e-6; });
  let a = 0; for (let k = 0; k < p.length; k++) { const q = p[k], r = p[(k + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; }
  return a < 0 ? p.reverse() : p; // CCW
}

// ── Extrusión con bisel hacia dentro ──
export function buildBar(d, BEVEL) {
  const p = contour(d), N = p.length;
  const nrm = p.map((_, k) => {
    const a = p[(k + N - 1) % N], b = p[k], c = p[(k + 1) % N];
    let nx = (b[1] - a[1]) + (c[1] - b[1]), ny = -(b[0] - a[0]) - (c[0] - b[0]);
    const l = Math.hypot(nx, ny) || 1; return [nx / l, ny / l];
  });
  const rings = [], steps = BEVEL > 0 ? BEVEL_STEPS : 0;
  for (let k = 0; k <= steps; k++) rings.push(steps ? (k / steps) * Math.PI / 2 : Math.PI / 2);
  const prof = [...rings.map((t) => [t, 1]), ...rings.slice().reverse().map((t) => [t, -1])]; // [θ, cara]
  const pos = [], nor = [], idx = [];
  for (const [t, side] of prof) {
    const off = -BEVEL * (1 - Math.sin(t)), z = side * (DEPTH / 2 - BEVEL * (1 - Math.cos(t)));
    for (let k = 0; k < N; k++) {
      pos.push(p[k][0] + nrm[k][0] * off, p[k][1] + nrm[k][1] * off, z);
      nor.push(nrm[k][0] * Math.sin(t), nrm[k][1] * Math.sin(t), side * Math.cos(t));
    }
  }
  for (let r = 0; r < prof.length - 1; r++) for (let k = 0; k < N; k++) {
    const a = r * N + k, b = (r + 1) * N + k, a1 = r * N + (k + 1) % N, b1 = (r + 1) * N + (k + 1) % N;
    idx.push(a, b, a1, a1, b, b1);
  }
  // tapas: abanico desde el centroide (las barras son estrelladas respecto a su centro)
  let cx = 0, cy = 0; for (const q of p) { cx += q[0]; cy += q[1]; } cx /= N; cy /= N;
  for (const [ring, side] of [[0, 1], [prof.length - 1, -1]]) {
    const c = pos.length / 3; pos.push(cx, cy, side * DEPTH / 2); nor.push(0, 0, side);
    for (let k = 0; k < N; k++) { const j = (ring * N + k) * 3; pos.push(pos[j], pos[j + 1], pos[j + 2]); nor.push(0, 0, side); }
    for (let k = 0; k < N; k++) {
      const i0 = c + 1 + k, i1 = c + 1 + (k + 1) % N;
      side > 0 ? idx.push(c, i0, i1) : idx.push(c, i1, i0);
    }
  }
  return { positions: new Float32Array(pos), normals: new Float32Array(nor), indices: new Uint32Array(idx), centroid: [cx, cy] };
}
// ?bevel=0 → sin bisel: el plano frontal ES el path oficial (con bisel, lo es el contorno visto de frente)
export const geometry = (bevel = BEVEL) => BARS.map((b) => ({ cls: b.cls, ...buildBar(b.d, bevel) }));

// ── Cámara fija ──
// Axonométrica: ortográfica vista desde (yaw, pitch). ?view=front → frontal exacta (prueba de fidelidad).
export function camera(aspect, front) {
  const yaw = front ? 0 : 26 * Math.PI / 180, pitch = front ? 0 : 14 * Math.PI / 180;
  const dir = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  const h = front ? 1 : 1.32; // semialto del encuadre
  let w = h * aspect;
  if (front) w = (VW / VH); // encuadre exacto del viewBox
  return { dir, halfH: front ? 1 : h, halfW: w, eye: dir.map((v) => v * 10) };
}
export function lookAt(eye) { // vista (columna mayor), objetivo en el origen, up = +y
  const f = norm(eye.map((v) => -v)), s = norm(cross(f, [0, 1, 0])), u = cross(s, f);
  return [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0,
    -dot(s, eye), -dot(u, eye), dot(f, eye), 1];
}
export const ortho = (l, r, b, t, n, f) => [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0,
  -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1];
export function mul(a, b) { const o = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return o; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
export function norm(a) { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }

// ── Arnés: entradas, amortiguación, render bajo demanda, pausa y limpieza ──
// renderer = { resize(wPx, hPx, dpr), render(state), gl, dispose() }
export function run(canvas, renderer, opts = {}) {
  const front = opts.front;
  const st = {
    light: [0.35, 0.55], lightT: [0.35, 0.55],         // posición de la luz principal (NDC del puntero)
    off: [0, 0, 0], offT: [0, 0, 0],                    // traslación de cada barra sobre su eje (mundo)
    near: [0, 0, 0], pxToWorld: 0.004, cam: null, timing: opts.timing ?? null,
  };
  let raf = 0, last = 0, visible = true, onScreen = true, disposed = false, slow = 0;
  let dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.5 : 2);

  const fit = () => {
    const r = canvas.getBoundingClientRect();
    st.cam = camera(r.width / r.height, front); st.pxToWorld = (2 * st.cam.halfH) / r.height;
    const { halfW: w, halfH: h } = st.cam;
    st.view = lookAt(st.cam.eye); st.proj = ortho(-w, w, -h, h, 0.1, 30); st.vp = mul(st.proj, st.view);
    renderer.resize(r.width, r.height, dpr, st); kick();
  };
  const scrollP = () => {
    if (front || !opts.scrollEl) return 0;
    const r = opts.scrollEl.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height * 0.7)));
  };
  const targets = () => {
    const p = scrollP(), sep = [0, 0.32, -0.32]; // despiece: bar-1 fija, bar-2 ↗, bar-3 ↙ (siempre sobre el eje)
    for (let i = 0; i < 3; i++) st.offT[i] = sep[i] * p + st.near[i] * 12 * st.pxToWorld;
    opts.onProgress?.(p);
  };
  const step = (t) => {
    raf = 0; if (disposed) return;
    const restart = !last;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 1 / 60); last = t;
    const k = 1 - Math.exp(-6 * dt); let moving = false;
    for (let i = 0; i < 2; i++) { const d = st.lightT[i] - st.light[i]; st.light[i] += d * k; if (Math.abs(d) > 1e-4) moving = true; }
    for (let i = 0; i < 3; i++) { const d = st.offT[i] - st.off[i]; st.off[i] += d * (1 - Math.exp(-10 * dt)); if (Math.abs(d) > 1e-5) moving = true; }
    const t0 = performance.now();
    renderer.render(st);
    const cpu = performance.now() - t0;
    if (st.timing) st.timing.push(cpu);
    // sonda de nivel: si el frame cuesta > 20 ms de forma repetida, baja el DPR
    if (!restart && t - st.prevT > 20 && ++slow > 10 && dpr > 1) { dpr = 1; slow = 0; fit(); }
    st.prevT = t;
    if (moving || opts.continuous) raf = requestAnimationFrame(step); else last = 0;
  };
  const kick = () => { if (!raf && visible && onScreen && !disposed) raf = requestAnimationFrame(step); };

  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    st.lightT[0] = Math.max(-1.2, Math.min(1.2, x)); st.lightT[1] = Math.max(-1, Math.min(1.2, y));
    // proximidad a cada barra: distancia del puntero a su centroide proyectado
    const P = (c) => { const m = st.vp; const X = m[0] * c[0] + m[4] * c[1] + m[12], Y = m[1] * c[0] + m[5] * c[1] + m[13]; return [X, Y]; };
    for (let i = 0; i < 3; i++) {
      const [sx, sy] = P(renderer.geo[i].centroid);
      const dist = Math.hypot(x - sx, (y - sy) / (r.width / r.height));
      st.near[i] = Math.max(0, 1 - dist / 0.35);
    }
    targets(); kick();
  };
  const onLeave = () => { st.near = [0, 0, 0]; st.lightT = [0.35, 0.55]; targets(); kick(); };
  const onScroll = () => { targets(); kick(); };
  const onVis = () => { visible = !document.hidden; kick(); };
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; kick(); });
  const ro = new ResizeObserver(fit);

  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const host = opts.pointerEl ?? canvas;
  if (fine && !front) { host.addEventListener('pointermove', onMove); host.addEventListener('pointerleave', onLeave); }
  if (!fine && !front) canvas.addEventListener('pointerdown', (e) => { onMove(e); setTimeout(onLeave, 450); });
  addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  io.observe(canvas); ro.observe(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); opts.onLost?.(); });
  fit(); targets();

  return {
    state: st, kick,
    dispose() {
      disposed = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      host.removeEventListener('pointermove', onMove); host.removeEventListener('pointerleave', onLeave);
      removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', onVis);
      renderer.dispose();
    },
  };
}

// Paleta (doc 21 §7). sRGB → lineal para iluminar.
export const hex = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
export const COLORS = { violet: '#6B6AF4', ink: '#0F0F0F', cream: '#F0EEE9' };
export function barColors(mode) { // por defecto: isotipo completo en violet (doc 21 §3). ?color=split = [HIP] doc 22 §11.2
  return mode === 'split' ? [COLORS.violet, COLORS.ink, COLORS.ink] : mode === 'ink' ? [COLORS.ink, COLORS.ink, COLORS.ink] : [COLORS.violet, COLORS.violet, COLORS.violet];
}
