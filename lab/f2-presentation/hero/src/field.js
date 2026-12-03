// F2 · PRESENTACIÓN — variante del runtime de lab/f2-exploration/field/src/field.js (el original no se toca).
// Solo las finalistas: 1 Isolíneas · 3 Trama. Cambios respecto a F2:
//   · un SDF por barra (canales R, G, B; A = unión en reposo) para que el campo siga a cada barra cuando se traslada;
//   · coreografía de la marca oficial: entra 1-2-3 por su eje de 45° (doc 21, «loader») y sale por el mismo eje
//     ligada al scroll. Solo traslación por el eje y opacidad: la marca no rota, no se escala, no se deforma;
//   · tope de DPR 1.5 (remedio propuesto en el informe F2 al coste de GPU de estas dos direcciones).
// Capas: la marca es el <svg class="mark"> oficial; el shader nunca la dibuja, solo lee su SDF.
import { BARS, VIEWBOX } from '../../../f2-exploration/field/src/paths.gen.js'; // generado desde lab/brand/isotipo.svg

const T = { start: performance.now() };
const state = { timing: [], gpu: null, scale: 1, frames: 0 };
window.__field = { t: T, state, reason: null };

const host = document.querySelector('[data-field]');
const D = Number(host?.dataset.field) === 3 ? 3 : 1;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saveData = navigator.connection?.saveData === true;
const showMark = () => document.documentElement.classList.remove('mark-pending'); // la marca nunca queda oculta si el campo no arranca
const stop = (why) => { window.__field.reason = why; host?.setAttribute('data-field-off', why); showMark(); };

async function run() {
  const canvas = document.createElement('canvas');
  canvas.className = 'field-canvas'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) return stop('sin webgl2');
  window.__field.gl = gl;
  host.prepend(canvas);
  const mark = host.querySelector('.mark');
  const calmEls = host.dataset.calm ? [...document.querySelectorAll(host.dataset.calm)].slice(0, 4) : [];
  const mobile = matchMedia('(max-width: 767px)').matches;

  // ── programa por dirección ──
  T.compileStart = performance.now();
  const prog = await link(gl, VS_QUAD, D === 1 ? FS_ISO : FS_TRAMA);
  if (!prog) return stop('shader');
  T.linked = performance.now();
  const U = (n) => gl.getUniformLocation(prog, n);
  const u = Object.fromEntries(['uRes', 'uTime', 'uScroll', 'uAspect', 'uDpr', 'uPtr', 'uSdf', 'uCalm', 'uOff', 'uPres', 'uRest'].map((n) => [n, U(n)]));
  gl.bindVertexArray(gl.createVertexArray());
  { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); }
  const sdfTex = gl.createTexture();

  // ── tamaño, SDF y zona de calma: solo al cambiar el layout ──
  let W = 1, H = 1, dpr = 1, calm = new Float32Array(16), pxPerVb = 1;
  const resize = () => {
    const r = host.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    dpr = Math.min(devicePixelRatio || 1, 1.5) * state.scale;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const s0 = performance.now(); pxPerVb = buildSdf(gl, sdfTex, mark, r, W, H); T.sdf = +(performance.now() - s0).toFixed(1);
    calm.fill(0);
    calmEls.forEach((el, i) => { const c = el.getBoundingClientRect(); calm.set([(c.left - r.left) / W, 1 - (c.bottom - r.top) / H, (c.right - r.left) / W, 1 - (c.top - r.top) / H], i * 4); });
    dirty = true;
  };

  // ── entradas: puntero con muelle crítico, scroll ligado (sin duración) ──
  const ptr = { tx: .7, ty: .5, x: .7, y: .5, vx: 0, vy: 0, on: 0, ton: 0 };
  const setPtr = (e) => {
    const r = host.getBoundingClientRect();
    ptr.tx = (e.clientX - r.left) / r.width; ptr.ty = 1 - (e.clientY - r.top) / r.height;
    ptr.ton = ptr.tx >= 0 && ptr.tx <= 1 && ptr.ty >= 0 && ptr.ty <= 1 ? 1 : 0; wake();
  };
  const cleanup = [];
  const on = (t, ev, f, o) => { t.addEventListener(ev, f, o); cleanup.push(() => t.removeEventListener(ev, f, o)); };
  on(window, 'pointermove', setPtr, { passive: true });
  on(window, 'pointerdown', setPtr, { passive: true });
  on(document.documentElement, 'pointerleave', () => { ptr.ton = 0; wake(); });
  let scroll = 0;
  on(window, 'scroll', () => { dirty = true; wake(); }, { passive: true });

  // ── ciclo: rAF solo mientras el campo está visible, la pestaña activa y sin pausa (nunca permanente) ──
  let visible = true, paused = false, raf = 0, last = 0, time = 8, dirty = true;
  const pauseBtn = host.querySelector('.field-pause');
  if (pauseBtn) on(pauseBtn, 'click', () => { paused = !paused; pauseBtn.setAttribute('aria-pressed', String(paused)); pauseBtn.textContent = paused ? 'Reanudar' : 'Pausar'; wake(); });
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }); io.observe(host); cleanup.push(() => io.disconnect());
  on(document, 'visibilitychange', wake);
  const ro = new ResizeObserver(resize); ro.observe(host); cleanup.push(() => ro.disconnect());
  function wake() { if (!raf && visible && !document.hidden && (!paused || dirty || choreoBusy) && !(reduced && !dirty)) raf = requestAnimationFrame(frame); }

  // ── coreografía de la marca: posición de cada barra sobre su eje (unidades del viewBox) y presencia 0..1 ──
  // Entrada 1-2-3: 900 ms ease-out-expo, escalonado 80 ms (nivel narrativo, doc 21 §13). Salida: ligada al scroll.
  const paths = mark ? [...mark.querySelectorAll('path')] : [];
  const ENTER = 150, EXIT = 320, expo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let ent = reduced ? 10 : 0, choreoBusy = true;
  const off = new Float32Array(6), pres = new Float32Array(3);
  const choreo = (dt, q) => {
    if (!reduced) ent += dt;
    let rest = true, moving = false;
    paths.forEach((el, i) => {
      const e = expo(Math.max(0, (ent - i * .08) / .9));
      const x = reduced ? 0 : sm(.12 + i * .07, .62 + i * .07, q);           // salida 1-2-3 al desplazarse
      const t = -ENTER * (1 - e) + EXIT * x;                                   // traslación sobre el eje
      const a = Math.min(sm(0, .35, e), 1 - sm(.55, 1, x));
      const k = t / Math.SQRT2;                                                // eje: (+1, −1) en el viewBox (y hacia abajo)
      el.style.transform = `translate(${k.toFixed(2)}px, ${(-k).toFixed(2)}px)`; el.style.opacity = a.toFixed(3);
      off[i * 2] = off[i * 2 + 1] = k * pxPerVb / H;                           // en p (y hacia arriba): (+, +)
      pres[i] = a;
      if (Math.abs(t) > .01 || a < .999) rest = false;
      if (e < 1) moving = true;
    });
    choreoBusy = moving; return rest;
  };
  window.__replay = () => { ent = 0; dirty = true; wake(); };
  choreo(0, 0); showMark(); // estado inicial aplicado antes de revelar: sin destello

  const slow = [];
  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
    const live = !paused && !reduced;
    if (live) time += dt;
    // muelle crítico (k = 140) para el puntero y su presencia
    const k = 140, c = 2 * Math.sqrt(k);
    const ax = k * (ptr.tx - ptr.x) - c * ptr.vx, ay = k * (ptr.ty - ptr.y) - c * ptr.vy;
    ptr.vx += ax * dt; ptr.vy += ay * dt; ptr.x += ptr.vx * dt; ptr.y += ptr.vy * dt;
    ptr.on += (ptr.ton - ptr.on) * (1 - Math.exp(-dt * 6));
    const r = host.getBoundingClientRect();
    scroll = Math.min(1, Math.max(0, -r.top / r.height));
    const rest = choreo(dt, scroll);
    const t0 = performance.now();
    state.gpu?.begin();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog);
    gl.uniform2f(u.uRes, canvas.width, canvas.height); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uScroll, reduced ? 0 : scroll);
    gl.uniform1f(u.uAspect, W / H); gl.uniform1f(u.uDpr, dpr);
    gl.uniform3f(u.uPtr, ptr.x, ptr.y, reduced ? 0 : ptr.on);
    gl.uniform4fv(u.uCalm, calm); gl.uniform2fv(u.uOff, off); gl.uniform3fv(u.uPres, pres); gl.uniform1f(u.uRest, rest ? 1 : 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sdfTex); gl.uniform1i(u.uSdf, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    state.gpu?.end();
    state.timing.push(performance.now() - t0); if (state.timing.length > 600) state.timing.shift();
    state.frames++; dirty = false;
    if (!T.firstFrame) { T.firstFrame = performance.now(); host.setAttribute('data-field-on', ''); }
    // resolución adaptativa: si el p90 del intervalo pasa de 20 ms, baja la escala (mínimo 0.5)
    if (live) { slow.push(now); if (slow.length > 61) slow.shift(); }
    if (live && slow.length === 61 && state.scale > .5) {
      const iv = slow.slice(1).map((x, i) => x - slow[i]).sort((a, b) => a - b);
      if (iv[54] > 20) { state.scale = Math.max(.5, state.scale * .8); slow.length = 0; resize(); }
    }
    if (live || choreoBusy) wake();
  }
  T.preResize = performance.now(); resize(); T.sized = performance.now(); wake();
  window.__field.ctl = { gl, state, destroy: () => { cancelAnimationFrame(raf); cleanup.forEach((f) => f()); canvas.remove(); } };
  T.ready = performance.now();
}

// ── SDF de la marca oficial: Path2D de los paths oficiales → máscara → transformada de distancia exacta ──
// Felzenszwalb & Huttenlocher (2012), O(n). Distancia en unidades de la altura del canvas, positiva fuera.
function buildSdf(gl, tex, mark, hostRect, W, H) {
  const cell = Math.max(2, Math.max(W, H) / 384);
  const gw = Math.ceil(W / cell), gh = Math.ceil(H / cell), n = gw * gh, INF = 1e20;
  const cv = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(gw, gh) : Object.assign(document.createElement('canvas'), { width: gw, height: gh });
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  let s = 1;
  const out = new Float32Array(n * 4).fill(1);
  const field = (fill) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, gw, gh);
    if (mark) {
      const m = mark.getBoundingClientRect();
      s = Math.min(m.width / VIEWBOX[0], m.height / VIEWBOX[1]); // preserveAspectRatio xMidYMid meet (rect en reposo: la clase .mark no se transforma)
      const ox = m.left - hostRect.left + (m.width - VIEWBOX[0] * s) / 2, oy = m.top - hostRect.top + (m.height - VIEWBOX[1] * s) / 2;
      ctx.setTransform(s / cell, 0, 0, s / cell, ox / cell, oy / cell); fill();
    }
    const px = ctx.getImageData(0, 0, gw, gh).data, inside = new Float64Array(n), outside = new Float64Array(n);
    for (let i = 0; i < n; i++) { const a = px[i * 4 + 3] > 127; outside[i] = a ? 0 : INF; inside[i] = a ? INF : 0; }
    edt(outside, gw, gh); edt(inside, gw, gh);
    return (i) => (Math.sqrt(outside[i]) - Math.sqrt(inside[i])) * cell / H;
  };
  // A = unión = mínimo de las tres barras (exacto fuera de la marca, que es donde el campo lo usa): 3 transformadas, no 4
  const chans = BARS.map((b) => field(() => ctx.fill(new Path2D(b.d))));
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const i = y * gw + x, o = ((gh - 1 - y) * gw + x) * 4; // fila 0 abajo: uv con y hacia arriba
    const r = chans[0](i), g = chans[1](i), b = chans[2](i);
    out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = Math.min(r, g, b);
  }
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, gw, gh, 0, gl.RGBA, gl.FLOAT, out);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return s;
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

// Compilación sin bloquear el hilo principal: con KHR_parallel_shader_compile se consulta COMPLETION_STATUS
// en vez de LINK_STATUS (que obliga a esperar al driver: ~0.6 s medidos en esta máquina).
async function link(gl, vs, fs) {
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
  gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
  const ext = gl.getExtension('KHR_parallel_shader_compile');
  if (ext) while (!gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 16));
  if (gl.getProgramParameter(p, gl.LINK_STATUS)) return p;
  console.error(gl.getShaderInfoLog(a) || gl.getShaderInfoLog(b) || gl.getProgramInfoLog(p));
  return null;
}

// ── GLSL ──
const COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uScroll, uAspect, uDpr, uRest; uniform vec3 uPtr, uPres; uniform vec2 uOff[3]; uniform sampler2D uSdf; uniform vec4 uCalm[4];
const vec3 INK = vec3(15.,15.,15.)/255., CREAM = vec3(240.,238.,233.)/255., VIOLET = vec3(107.,106.,244.)/255., LIME = vec3(191.,234.,0.)/255.;
const vec2 AXIS = vec2(.70710678, .70710678); // eje de las barras: abajo-izquierda → arriba-derecha
vec2 hash2(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return -1. + 2.*fract(sin(p)*43758.5453123); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*(3.-2.*f);
  return mix(mix(dot(hash2(i),f), dot(hash2(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(hash2(i+vec2(0,1)),f-vec2(0,1)), dot(hash2(i+vec2(1,1)),f-vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float a = .5, s = 0.; mat2 m = mat2(1.6,1.2,-1.2,1.6); for (int i = 0; i < 4; i++){ s += a*noise(p); p = m*p; a *= .5; } return s; }
// SDF de la marca en p (unidades de altura). En reposo, un solo acceso (canal A = unión). En movimiento, cada barra
// se lee desplazada por su traslación sobre el eje; una barra ausente (presencia 0) se aleja del campo.
// Fuera de la textura (barra desplazada) se extrapola la distancia en vez de repetir el borde (CLAMP_TO_EDGE).
vec4 samp(vec2 q){ vec2 k = vec2(uAspect, 1.), uv = q/k, c = clamp(uv, 0., 1.); return texture(uSdf, c) + length((uv - c)*k); }
float sdfP(vec2 p){
  if (uRest > .5) return samp(p).a;
  float d0 = samp(p - uOff[0]).r + (1. - uPres.x)*.6;
  float d1 = samp(p - uOff[1]).g + (1. - uPres.y)*.6;
  float d2 = samp(p - uOff[2]).b + (1. - uPres.z)*.6;
  return min(d0, min(d1, d2));
}
// zonas de calma (hasta 4 rectángulos de texto): el campo baja al 20 % detrás del texto para no competir con él
float calm(vec2 uv){ float o = 1.; for (int i = 0; i < 4; i++) { vec4 c = uCalm[i]; if (c.z <= c.x) continue; vec2 q = max(c.xy-uv, uv-c.zw); o = min(o, smoothstep(0., .05, max(q.x,q.y))); } return mix(.2, 1., o); }
`;
const VS_QUAD = `#version 300 es
in vec2 p; out vec2 vUv; void main(){ vUv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

// 1 · ISOLÍNEAS — la marca como fuente de un campo de potencial. Isolíneas grabadas: precisas junto a la marca,
// orgánicas lejos (precisión ↔ oficio). Relieve: el grosor del trazo sigue la pendiente iluminada a 45° (grabado).
// Cursor: masa que curva las líneas (lente). Scroll: las líneas se propagan hacia fuera.
const FS_ISO = COMMON + `
in vec2 vUv; out vec4 o;
void main(){
  vec2 p = vUv*vec2(uAspect,1.);
  float d = sdfP(p);
  vec2 c = uPtr.xy*vec2(uAspect,1.);
  float bump = uPtr.z*.06*exp(-dot(p-c,p-c)/.014);
  float far = smoothstep(0., .5, d);
  vec2 w = vec2(fbm(p*2.2 - uTime*.03), fbm(p*2.2 + 5.2 + uTime*.025));
  float n = fbm(p*1.6 + vec2(uTime*.02, -uTime*.015) + .9*w);
  float phi = d + far*.06*n + bump - uScroll*.18 - uTime*.0035;
  float v = phi*44.;
  float fw = max(fwidth(v), 1e-4);
  float dist = abs(fract(v+.5)-.5)/fw;                       // px hasta la isolínea más cercana
  vec2 g = vec2(dFdx(phi), dFdy(phi));
  float lit = dot(normalize(g+1e-7), vec2(-.70710678, .70710678));
  float major = step(mod(floor(v+.5), 5.), .5);
  float wpx = mix(.6, 1.7, .5-.5*lit)*(1.+.9*major)*max(1., uDpr*.8);
  float a = 1. - smoothstep(wpx*.5-.6, wpx*.5+.6, dist);
  // sin líneas en los huecos entre barras (cresta del SDF): la primera isolínea rodea al grupo completo
  a *= smoothstep(.022, .036, d) * (1. - smoothstep(.3, .65, fw)) * calm(vUv);
  vec3 line = mix(INK, VIOLET, major*.85);
  o = vec4(mix(CREAM, line, a*.9), 1.);
}`;

// 3 · TRAMA — impresión. Semitono a 45° (el ángulo clásico de la tinta negra = el eje de la marca). La marca, sobre
// el papel, proyecta una sombra larga por su eje calculada sobre su SDF (relieve 2D/3D). Ruido lento como «papel».
// Cursor: lupa de imprentero que amplía la trama. Scroll: la sombra se alarga (la marca «se levanta»).
const FS_TRAMA = COMMON + `
in vec2 vUv; out vec4 o;
void main(){
  vec2 p = vUv*vec2(uAspect,1.);
  vec2 c = uPtr.xy*vec2(uAspect,1.);
  float lens = uPtr.z*smoothstep(.2, .0, length(p-c));
  vec2 pw = c + (p-c)*(1. - .5*lens);                                // lupa: amplía la trama
  float cell = 7.5*uDpr/uRes.y;
  mat2 R = mat2(.70710678, .70710678, -.70710678, .70710678);
  vec2 g = R*pw/cell, id = floor(g) + .5, f = g - id;
  vec2 cc = transpose(R)*(id*cell);                                  // centro de la celda en p
  float d = sdfP(cc);
  float len = mix(.05, .5, uScroll) + .03;
  float res = 1., t = .01;
  for (int k = 0; k < 32; k++) {                                     // sombra suave hacia la luz, a lo largo del eje
    float h = sdfP(cc + AXIS*t);
    if (h < .001) { res = 0.; break; }
    res = min(res, 10.*h/t);
    t += max(h*.7, .006);
    if (t > len) break;
  }
  float shadow = (1. - clamp(res, 0., 1.))*(1. - .55*smoothstep(0., len, t));     // se aclara al alejarse
  vec2 w = vec2(fbm(cc*1.8 + uTime*.02), fbm(cc*1.8 + 3.1 - uTime*.02));
  float paper = .14 + .2*smoothstep(-.4, .5, fbm(cc*1.3 + .8*w + uTime*.01));
  float tone = clamp(paper + .7*shadow + .2*exp(-max(d, 0.)*55.), 0., 1.)*calm(cc/vec2(uAspect,1.));
  tone *= step(0., sdfP(p));                                          // el recorte de la marca usa el píxel real: la lupa no la amplía
  float r = sqrt(tone)*.6;
  float aa = length(fwidth(g))*.75;
  float dot_ = 1. - smoothstep(r - aa, r + aa, length(f));
  o = vec4(mix(VIOLET, INK, dot_), 1.);
}`;

// Arranque al final del módulo: los GLSL de arriba ya están definidos.
if (!host) stop('sin host');
else if (saveData) stop('save-data');
else run();
