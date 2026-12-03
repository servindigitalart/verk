// F3 · el isotipo oficial como núcleo del sistema (sin redibujarlo).
//   · SDF por barra desde los paths oficiales de lab/brand/isotipo.svg (transformada exacta de Felzenszwalb).
//   · Movimiento de la marca: SOLO traslación de cada barra sobre su eje de 45° + opacidad (doc 21 §5, F3 §1.3).
//       respiración autónoma: 3 px, ciclo de 5.2 s, desfase barra a barra (siempre activa, independiente del cursor)
//       entrada 1-2-3: 900 ms ease-out-expo, escalonado 80 ms (como F2 Presentation)
//       ráfaga (clic / tap / tecla): +9 px por el eje y vuelta, 1-2-3, ~1.2 s; además alimenta la energía del campo
//   · Puntero y touch con muelle crítico; la «presencia» del cursor sube y baja suave.
import { BARS, VIEWBOX } from '../../f2-exploration/field/src/paths.gen.js'; // generado desde lab/brand/isotipo.svg (solo lectura)

export function createMark({ host, markEl, reduced }) {
  const paths = markEl ? [...markEl.querySelectorAll('path')] : [];
  const st = {
    ent: reduced ? 10 : 0, t: 0, burstT: 10, burstAt: [.5, .5],
    off: new Float32Array(6), pres: new Float32Array([1, 1, 1]), breath: new Float32Array(3),
    pxPerVb: 1, W: 1, H: 1,
    ptr: { tx: -1, ty: -1, x: -1, y: -1, vx: 0, vy: 0, on: 0, ton: 0, down: 0 },
  };
  const expo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // posición del puntero en p (unidades de altura, y hacia arriba) — se convierte en el shader con uAspect
  const setPtr = (e) => {
    const r = host.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    st.ptr.tx = (e.clientX - r.left) / r.height; st.ptr.ty = 1 - (e.clientY - r.top) / r.height;
    st.ptr.ton = inside ? 1 : 0;
    return inside;
  };
  const api = {
    st,
    // sincronización externa (modo autónomo / recorrido sintético): mismas reglas que un puntero real
    pointer(x, y, on = 1) { st.ptr.tx = x; st.ptr.ty = y; st.ptr.ton = on; },
    onPointerMove: (e) => { setPtr(e); },
    onPointerDown: (e) => { if (setPtr(e)) api.burst(st.ptr.tx, st.ptr.ty); },
    onLeave: () => { st.ptr.ton = 0; },
    burst(x = st.ptr.x, y = st.ptr.y) { if (reduced) return; st.burstT = 0; st.burstAt = [x, y]; },
    replay() { st.ent = 0; },

    // SDF (RGBA: barra 1, 2, 3, unión) para el rectángulo actual del host. Coste medido en F2P: ~32 ms a 1440.
    sdf(maxSide = 384) {
      const hr = host.getBoundingClientRect(); st.W = Math.max(1, hr.width); st.H = Math.max(1, hr.height);
      const cell = Math.max(2, Math.max(st.W, st.H) / maxSide);
      const gw = Math.ceil(st.W / cell), gh = Math.ceil(st.H / cell), n = gw * gh, INF = 1e20;
      const cv = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(gw, gh) : Object.assign(document.createElement('canvas'), { width: gw, height: gh });
      const c2 = cv.getContext('2d', { willReadFrequently: true });
      let s = 1, ox = 0, oy = 0;
      if (markEl) {
        const m = markEl.getBoundingClientRect();
        s = Math.min(m.width / VIEWBOX[0], m.height / VIEWBOX[1]); // preserveAspectRatio xMidYMid meet
        ox = m.left - hr.left + (m.width - VIEWBOX[0] * s) / 2; oy = m.top - hr.top + (m.height - VIEWBOX[1] * s) / 2;
      }
      st.pxPerVb = s;
      const field = (d) => {
        c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, gw, gh);
        if (markEl) { c2.setTransform(s / cell, 0, 0, s / cell, ox / cell, oy / cell); c2.fill(new Path2D(d)); }
        const px = c2.getImageData(0, 0, gw, gh).data, inside = new Float64Array(n), outside = new Float64Array(n);
        for (let i = 0; i < n; i++) { const a = px[i * 4 + 3] > 127; outside[i] = a ? 0 : INF; inside[i] = a ? INF : 0; }
        edt(outside, gw, gh); edt(inside, gw, gh);
        return (i) => (Math.sqrt(outside[i]) - Math.sqrt(inside[i])) * cell / st.H;
      };
      const ch = BARS.map((b) => field(b.d));
      const data = new Float32Array(n * 4);
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
        const i = y * gw + x, o = ((gh - 1 - y) * gw + x) * 4; // fila 0 abajo: y hacia arriba
        const r = ch[0](i), g = ch[1](i), b = ch[2](i);
        data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = Math.min(r, g, b);
      }
      // centros de las barras en p (para fuerzas por barra en las simulaciones)
      st.centers = BARS.map((b) => { const nums = b.d.match(/-?\d*\.?\d+/g).map(Number); let sx = 0, sy = 0, k = 0; for (let j = 0; j + 1 < nums.length; j += 2) { sx += nums[j]; sy += nums[j + 1]; k++; } return [(ox + s * sx / k) / st.H, 1 - (oy + s * sy / k) / st.H]; });
      return { w: gw, h: gh, data };
    },

    // Zonas de lectura: hasta 4 elementos → (cx, cy, hx, hy) en p
    calm(els) {
      const hr = host.getBoundingClientRect(), out = new Float32Array(16);
      els.slice(0, 4).forEach((el, i) => {
        const r = el.getBoundingClientRect();
        out.set([(r.left + r.width / 2 - hr.left) / hr.height, 1 - (r.top + r.height / 2 - hr.top) / hr.height, r.width / 2 / hr.height, r.height / 2 / hr.height], i * 4);
      });
      return out;
    },

    // Avanza la coreografía; devuelve true mientras algo de la marca se esté moviendo por sí mismo.
    update(dt, scroll = 0) {
      if (!reduced) { st.ent += dt; st.t += dt; st.burstT += dt; }
      const p = st.ptr, k = 140, c = 2 * Math.sqrt(k);
      if (p.x < 0) { p.x = p.tx; p.y = p.ty; }
      p.vx += (k * (p.tx - p.x) - c * p.vx) * dt; p.vy += (k * (p.ty - p.y) - c * p.vy) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.on += (p.ton - p.on) * (1 - Math.exp(-dt * 5));
      const B = 3 / Math.max(st.pxPerVb, 1e-3);                         // 3 px de respiración, en unidades del viewBox
      paths.forEach((el, i) => {
        const e = expo(Math.max(0, (st.ent - i * .08) / .9));
        const br = reduced ? 0 : Math.sin(st.t * (2 * Math.PI / 5.2) - i * 1.1);   // respiración desfasada
        const bt = Math.max(0, st.burstT - i * .07);
        const burst = reduced ? 0 : Math.sin(Math.min(1, bt / 1.1) * Math.PI) * Math.exp(-bt * 1.2) * 1.6;
        const x = reduced ? 0 : sm(.12 + i * .07, .62 + i * .07, scroll);         // salida 1-2-3 ligada al scroll
        const t = -150 * (1 - e) + B * br + (9 / Math.max(st.pxPerVb, 1e-3)) * burst + 320 * x;
        const a = Math.min(sm(0, .35, e), 1 - sm(.55, 1, x));
        const kk = t / Math.SQRT2;                                       // eje (+1, −1) en el viewBox (y hacia abajo)
        el.style.transform = `translate(${kk.toFixed(2)}px, ${(-kk).toFixed(2)}px)`;
        el.style.opacity = a.toFixed(3);
        st.off[i * 2] = st.off[i * 2 + 1] = kk * st.pxPerVb / st.H;     // en p (y hacia arriba): (+, +)
        st.pres[i] = a; st.breath[i] = .5 + .5 * br;
      });
      st.burst = reduced ? 0 : Math.exp(-st.burstT * 1.4) * (1 - Math.exp(-st.burstT * 30));
      return st.ent < 1.2 || st.burstT < 2;
    },
  };
  api.update(0, 0); // estado inicial antes de revelar la marca: sin destello
  return api;
}

function edt(g, w, h) {
  const len = Math.max(w, h), f = new Float64Array(len), d = new Float64Array(len), v = new Int32Array(len), z = new Float64Array(len + 1);
  const pass = (n) => {
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; d[q] = (q - v[j]) ** 2 + f[v[j]]; }
  };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; pass(h); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; pass(w); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
}
