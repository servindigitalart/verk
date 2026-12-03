// F3.1 · B · FLUID HALFTONE — simulación de fluido incompresible en GPU (Stam 1999, «Stable Fluids»; Harris 2004,
// GPU Gems cap. 38; vorticity confinement de Fedkiw 2001). Implementación propia; WebGL-Fluid-Simulation (MIT) solo
// como referencia de calidad, sin copiar código.
// Intención: que la textura sea una sustancia que se transporta y conserva, con estelas y remolinos reales.
//   · Resolución reducida: velocidad a 128 px de alto (celdas cuadradas), tinte a 320 px. La pantalla nunca simula.
//   · La marca es un obstáculo sólido (velocidad nula dentro, sin flujo entrante en su borde): el fluido la rodea.
//   · Fuerzas por barra, moduladas por su respiración: 1 remolino tangente · 2 chorro por su eje · 3 pulso radial.
//   · El tinte se relaja lentamente hacia un patrón fBm: la superficie nunca se vacía ni se satura.
//   · Coste por frame: ~6 pasadas + N iteraciones de Jacobi a 128² y 3 pasadas a 320². N se adapta (24 → 12).
import { HEAD, PALETTE, NOISE, MARK } from '../core/glsl.js';

const SIM = HEAD + PALETTE + NOISE + MARK + `
uniform sampler2D uSrc; uniform vec2 uTexel; uniform float uDt, uTime;
out vec4 o;
vec2 P(vec2 uv){ return uv*vec2(uAspect, 1.); }
`;
const CURL = SIM + `
void main(){
  float L = texture(uSrc, vUv - vec2(uTexel.x, 0.)).y, R = texture(uSrc, vUv + vec2(uTexel.x, 0.)).y;
  float B = texture(uSrc, vUv - vec2(0., uTexel.y)).x, T = texture(uSrc, vUv + vec2(0., uTexel.y)).x;
  o = vec4(.5*(R - L - T + B)/uTexel.y, 0., 0., 1.);                 // ω = ∂v/∂x − ∂u/∂y (celdas cuadradas: h = texel.y)
}`;
// Fuerzas: vorticity confinement + viento de curl noise + barras + cursor + ráfaga + obstáculo
const FORCE = SIM + `
uniform sampler2D uCurl; uniform float uConf, uWind, uCursor, uBurst, uBurstR, uE;
uniform vec3 uPtr, uBreath; uniform vec2 uPtrVel, uBurstAt;
void main(){
  vec2 v = texture(uSrc, vUv).xy, p = P(vUv);
  float cL = abs(texture(uCurl, vUv - vec2(uTexel.x, 0.)).x), cR = abs(texture(uCurl, vUv + vec2(uTexel.x, 0.)).x);
  float cB = abs(texture(uCurl, vUv - vec2(0., uTexel.y)).x), cT = abs(texture(uCurl, vUv + vec2(0., uTexel.y)).x);
  float c = texture(uCurl, vUv).x;
  vec2 N = vec2(cR - cL, cT - cB); N /= length(N) + 1e-5;
  v += uConf*vec2(N.y, -N.x)*c*uDt;                                  // devuelve los remolinos que la difusión numérica borra (ε = c·h, Fedkiw)
  v += curl(fbmd(p*1.25 + vec2(uTime*.04, 0.), 3))*uWind*uDt;        // viento autónomo, sin divergencia

  vec3 d = sdfBars(p);
  vec3 dx = (sdfBars(p + vec2(uE, 0.)) - d)/uE, dy = (sdfBars(p + vec2(0., uE)) - d)/uE;
  vec2 g1 = vec2(dx.x, dy.x), g3 = vec2(dx.z, dy.z);
  v += vec2(-g1.y, g1.x)*exp(-max(d.x, 0.)/.035)*.9*(.3 + uBreath.x)*uDt;                 // 1 · remolino
  v += AXIS*exp(-max(d.y, 0.)/.03)*.8*(.3 + uBreath.y)*uDt;                              // 2 · chorro por el eje
  v += g3*sin(uTime*2.6)*exp(-max(d.z, 0.)/.04)*1.1*(.3 + uBreath.z)*uDt;                // 3 · pulso radial

  vec2 dc = p - uPtr.xy; float fc = exp(-dot(dc, dc)/.0022)*uPtr.z*uCursor;
  v += clamp(uPtrVel, -4., 4.)*fc*.9;                                                    // el cursor inyecta su impulso
  vec2 db = p - uBurstAt; float rb = length(db);
  v += (db/(rb + 1e-4))*exp(-pow((rb - uBurstR)/.035, 2.))*uBurst*3.*uDt;                 // onda de la ráfaga

  float dm = min(d.x, min(d.y, d.z));
  if (dm < 0.) v = vec2(0.);                                          // obstáculo: la marca es sólida
  else if (dm < .012) { vec2 n = normalize(vec2(min(dx.x, min(dx.y, dx.z)), min(dy.x, min(dy.y, dy.z))) + 1e-6); float vn = dot(v, n); if (vn < 0.) v -= vn*n; }
  v /= max(1., length(v)/1.4);                                         // red de seguridad: |v| ≤ 1.4 alturas/s
  o = vec4(v, 0., 1.);
}`;
const DIV = SIM + `
void main(){
  float L = texture(uSrc, vUv - vec2(uTexel.x, 0.)).x, R = texture(uSrc, vUv + vec2(uTexel.x, 0.)).x;
  float B = texture(uSrc, vUv - vec2(0., uTexel.y)).y, T = texture(uSrc, vUv + vec2(0., uTexel.y)).y;
  o = vec4(.5*(R - L + T - B)/uTexel.y, 0., 0., 1.);
}`;
const JACOBI = SIM + `
uniform sampler2D uDiv;
void main(){
  float L = texture(uSrc, vUv - vec2(uTexel.x, 0.)).x, R = texture(uSrc, vUv + vec2(uTexel.x, 0.)).x;
  float B = texture(uSrc, vUv - vec2(0., uTexel.y)).x, T = texture(uSrc, vUv + vec2(0., uTexel.y)).x;
  float div = texture(uDiv, vUv).x;
  o = vec4((L + R + B + T - div*uTexel.y*uTexel.y)*.25, 0., 0., 1.);
}`;
const SCALE = SIM + `uniform float uK; void main(){ o = texture(uSrc, vUv)*uK; }`;   // arranque en caliente de la presión
const GRAD = SIM + `
uniform sampler2D uPressure;
void main(){
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.)).x, R = texture(uPressure, vUv + vec2(uTexel.x, 0.)).x;
  float B = texture(uPressure, vUv - vec2(0., uTexel.y)).x, T = texture(uPressure, vUv + vec2(0., uTexel.y)).x;
  vec2 v = texture(uSrc, vUv).xy - .5*vec2(R - L, T - B)/uTexel.y;
  if (sdfMark(P(vUv)) < 0.) v = vec2(0.);
  o = vec4(v, 0., 1.);
}`;
// Advección semilagrangiana: se sigue la velocidad hacia atrás y se muestrea (estable para cualquier dt)
const ADVECT = SIM + `
uniform sampler2D uVel; uniform float uDiss;
void main(){
  vec2 v = texture(uVel, vUv).xy;
  vec2 back = vUv - uDt*v/vec2(uAspect, 1.);
  o = texture(uSrc, back)/(1. + uDiss*uDt);
}`;
// Tinte: fuentes (bordes de las barras que respiran, cursor, ráfaga) + relajación hacia un patrón fBm lento
const DYE = SIM + `
uniform float uRelax, uIntensity, uBurst, uBurstR; uniform vec3 uPtr, uBreath; uniform vec2 uBurstAt;
void main(){
  vec2 p = P(vUv);
  float c = texture(uSrc, vUv).x;
  vec3 d = sdfBars(p);
  vec3 z = (max(d, 0.) - .03)/.018; vec3 band = exp(-z*z);                 // banda emisora fuera del margen limpio de la marca
  float edge = dot(band, .35 + .65*uBreath)*.9;
  vec2 dc = p - uPtr.xy; float fc = exp(-dot(dc, dc)/.0018)*uPtr.z;
  float ring = exp(-pow((length(p - uBurstAt) - uBurstR)/.03, 2.))*uBurst;
  float base = smoothstep(-.06, .42, fbm(p*1.9 + vec2(0., uTime*.015), 4));
  c += (edge*.9 + fc*1.6 + ring)*uDt*3.;
  c = mix(c, base*.8, uRelax*uDt);
  o = vec4(clamp(c, 0., 1.4), 0., 0., 1.);
}`;
// Empaquetado del campo para la composición: tono, desplazamiento (velocidad), energía
const PACK = SIM + `
uniform sampler2D uVel; uniform float uIntensity;
void main(){
  float dye = texture(uSrc, vUv).x; vec2 v = texture(uVel, vUv).xy;
  float tone = smoothstep(.06, .9, dye)*.8*uIntensity;
  o = vec4(tone, v*.05, length(v));
}`;
const INIT_DYE = SIM + `void main(){ vec2 p = P(vUv); float b = smoothstep(-.06, .42, fbm(p*1.9, 4)); o = vec4(b*.8, 0., 0., 1.); }`;
const CLEAR = SIM + `void main(){ o = vec4(0.); }`;

export default {
  name: 'fluid',
  aniso: 1.4,
  jacobi: 24,
  async init(ctx, env) {
    this.p = {};
    for (const [k, src] of Object.entries({ CURL, FORCE, DIV, JACOBI, SCALE, GRAD, ADVECT, DYE, PACK, INIT_DYE, CLEAR })) this.p[k] = await ctx.program(src);
    this.slowFrames = 0;
  },
  resize(ctx, env) {
    ['vel', 'dye', 'pres'].forEach((k) => this[k]?.dispose()); ['div', 'curl', 'field'].forEach((k) => this[k]?.dispose());
    const sh = 128, sw = Math.round(sh * env.aspect), dh = 320, dw = Math.round(dh * env.aspect);
    this.vel = ctx.pingpong(sw, sh, { format: 'RG16F' });
    this.pres = ctx.pingpong(sw, sh, { format: 'R16F' });
    this.div = ctx.target(sw, sh, { format: 'R16F' });
    this.curl = ctx.target(sw, sh, { format: 'R16F' });
    this.dye = ctx.pingpong(dw, dh, { format: 'R16F' });
    this.field = ctx.target(dw, dh, { format: 'RGBA16F' });
    this.reset(ctx, env);
    this.res = { sim: `${sw}×${sh}`, dye: `${dw}×${dh}` };
  },
  reset(ctx, env) {
    ctx.draw(this.p.CLEAR, {}, this.vel.read); ctx.draw(this.p.CLEAR, {}, this.pres.read);
    ctx.draw(this.p.INIT_DYE, { uAspect: env.aspect }, this.dye.read);
  },
  frame(ctx, env, dtIn) {
    const m = env.mark.st, M = env.markU();
    const dt = Math.min(dtIn, 1 / 30);
    if (dt > 0) {
      const common = { ...M, uDt: dt, uTime: env.time };
      ctx.draw(this.p.CURL, { ...common, uSrc: this.vel.read, uTexel: this.vel.texel }, this.curl);
      ctx.step(this.p.FORCE, this.vel, {
        ...common, uCurl: this.curl, uConf: 2.5 / 128, uWind: .55, uCursor: env.P.cursor, uE: 1 / 128,
        uPtr: [m.ptr.x, m.ptr.y, m.ptr.on], uPtrVel: [m.ptr.vx, m.ptr.vy], uBreath: m.breath,
        uBurst: m.burst ?? 0, uBurstR: Math.min(1.2, m.burstT * .5), uBurstAt: m.burstAt,
      });
      ctx.draw(this.p.DIV, { ...common, uSrc: this.vel.read, uTexel: this.vel.texel }, this.div);
      ctx.step(this.p.SCALE, this.pres, { uK: .8 });
      for (let i = 0; i < this.jacobi; i++) ctx.step(this.p.JACOBI, this.pres, { ...common, uDiv: this.div });
      ctx.step(this.p.GRAD, this.vel, { ...common, uPressure: this.pres.read });
      ctx.step(this.p.ADVECT, this.vel, { ...common, uVel: this.vel.read, uDiss: .25 });
      ctx.step(this.p.DYE, this.dye, {
        ...common, uRelax: .35, uIntensity: env.P.intensity, uPtr: [m.ptr.x, m.ptr.y, m.ptr.on * env.P.cursor], uBreath: m.breath,
        uBurst: m.burst ?? 0, uBurstR: Math.min(1.2, m.burstT * .5), uBurstAt: m.burstAt,
      });
      ctx.step(this.p.ADVECT, this.dye, { ...common, uVel: this.vel.read, uDiss: .04 });
      // presupuesto: si los frames se alargan, Jacobi baja a 12 (la presión converge menos; los remolinos siguen)
      this.slowFrames = dtIn > .022 ? this.slowFrames + 1 : Math.max(0, this.slowFrames - 1);
      if (this.slowFrames > 30 && this.jacobi > 12) { this.jacobi = 12; this.slowFrames = 0; }
    }
    ctx.draw(this.p.PACK, { ...M, uSrc: this.dye.read, uVel: this.vel.read, uTexel: this.dye.texel, uIntensity: env.P.intensity }, this.field);
    return this.field;
  },
};
