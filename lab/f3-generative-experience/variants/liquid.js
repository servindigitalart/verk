// F3.1 · A · LIQUID HALFTONE — domain warping + curl noise. Sin estado: una sola pasada de campo por frame.
// Intención: un material digital líquido. El patrón no «late»: se pliega (domain warping, Quilez) y lo arrastra un
// flujo vorticial sin divergencia (curl de una función de corriente, Bridson 2007), así que los remolinos ni se
// vacían ni se acumulan. Cada barra del isotipo moldea el flujo a su manera:
//   barra 1 · vórtice: un relieve gaussiano en la función de corriente → circulación que rodea la barra
//   barra 2 · lámina: corriente paralela a su eje, pegada a su superficie
//   barra 3 · ondas: frentes que nacen de su contorno y se alejan
// La respiración de cada barra modula su término. El cursor es un remolino con repulsión; la ráfaga, una onda de choque.
import { HEAD, PALETTE, NOISE, MARK } from '../core/glsl.js';

const FIELD = HEAD + PALETTE + NOISE + MARK + `
uniform float uTime, uIntensity, uCursor, uBurst, uBurstR, uE;
uniform vec3 uPtr, uBreath; uniform vec2 uPtrVel, uBurstAt;
out vec4 o;
void main(){
  vec2 p = vUv*vec2(uAspect, 1.);
  float t = uTime;
  vec3 d = sdfBars(p);
  vec3 dx = (sdfBars(p + vec2(uE, 0.)) - d)/uE, dy = (sdfBars(p + vec2(0., uE)) - d)/uE;
  vec2 g1 = vec2(dx.x, dy.x), g3 = vec2(dx.z, dy.z);

  // 1 · flujo base: curl de un fBm de dos escalas que evoluciona despacio
  vec3 psi = fbmd(p*1.15 + vec2(0., t*.045), 4) + .45*fbmd(p*2.6 + vec2(t*.03, 3.7), 3);
  vec2 v = curl(psi)*.05;

  // 2 · barras (respiración en uBreath, 0..1)
  float s1 = .0065, w1 = exp(-d.x*d.x/s1);                          // ψ1 = A·exp(−d²/σ²) → v = curl(ψ1)
  vec2 gpsi1 = g1*w1*(-2.*d.x/s1)*.0045*(.55 + .9*uBreath.x);
  v += vec2(gpsi1.y, -gpsi1.x);
  v += AXIS*exp(-max(d.y, 0.)/.045)*.016*(.45 + .9*uBreath.y);       // lámina a lo largo del eje
  float ph = d.z*58. - t*2.2;
  v += g3*sin(ph)*exp(-max(d.z, 0.)/.08)*.007*(.35 + .9*uBreath.z);  // ondas desde el contorno

  // 3 · cursor: remolino + repulsión + arrastre; ráfaga: anillo que se expande
  vec2 dc = p - uPtr.xy; float fc = exp(-dot(dc, dc)/.018)*uPtr.z*uCursor;
  v += (vec2(-dc.y, dc.x)*1.6 + dc*1.1)*fc*.32 + clamp(uPtrVel, -3., 3.)*fc*.012;
  vec2 db = p - uBurstAt; float rb = length(db);
  float ring = exp(-pow((rb - uBurstR)/.045, 2.))*uBurst;
  v += (db/(rb + 1e-4))*ring*.035;

  // 4 · tono: domain warping de tres niveles, leído aguas arriba del flujo (el material transporta el patrón)
  vec2 q = p - v*1.6;
  vec2 a = vec2(fbm(q*1.7 + vec2(0., t*.02), 4), fbm(q*1.7 + vec2(5.2, 1.3 - t*.018), 4));
  vec2 b = vec2(fbm(q*1.7 + 3.2*a + vec2(1.7, 9.2) + t*.012, 4), fbm(q*1.7 + 3.2*a + vec2(8.3, 2.8), 4));
  float n = fbm(q*1.7 + 3.4*b, 5);
  float dm = min(d.x, min(d.y, d.z));
  float body = smoothstep(.0, .36, n);                              // cuerpos de «tinta» con orillas definidas y papel limpio entre ellos
  float tone = body*.68*uIntensity;
  tone += .3*exp(-max(dm, 0.)/.045)*(.55 + .45*(uBreath.x + uBreath.y + uBreath.z)/3.);   // la marca carga el campo
  tone += .45*fc + .55*ring;
  o = vec4(tone, v*.22, length(v));
}`;

export default {
  name: 'liquid',
  aniso: 1.1,
  fieldScale: 1 / 3,
  async init(ctx, env) { this.prog = await ctx.program(FIELD); },
  resize(ctx, env) {
    this.field?.dispose(); this.field = ctx.target(env.fieldW, env.fieldH, { format: 'RGBA16F' });
  },
  frame(ctx, env) {
    const m = env.mark.st;
    ctx.draw(this.prog, {
      ...env.markU(), uTime: env.time + 7, uIntensity: env.P.intensity, uCursor: env.P.cursor,
      uPtr: [m.ptr.x, m.ptr.y, m.ptr.on], uPtrVel: [m.ptr.vx, m.ptr.vy], uBreath: m.breath,
      uBurst: m.burst ?? 0, uBurstR: Math.min(1.2, m.burstT * .55), uBurstAt: m.burstAt, uE: 1.5 / env.fieldH,
    }, this.field);
    return this.field;
  },
};
