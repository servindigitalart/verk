// F3.1 · C · REACTION HALFTONE — reacción-difusión de Gray-Scott (Pearson 1993; tutorial de Karl Sims).
// Intención: una textura que crece, se divide y se transforma según reglas. El par (F, k) elige la «especie» del patrón:
//   barra 1 · mitosis (manchas que se dividen) · barra 2 · coral (crecimiento ramificado) · barra 3 · gusanos (laberinto)
//   campo lejano · deriva lenta entre solitones y coral: transiciones entre patrones en el espacio y en el tiempo.
// La marca es inerte (u = 1, v = 0): el patrón nace en su contorno, que la respiración siembra de forma periódica.
// El cursor siembra a su paso y empuja localmente el régimen hacia mitosis; la ráfaga siembra un anillo.
// Precisión: RG32F. En half float los incrementos de ~1e-4 por paso se pierden y el patrón se congela.
// Coste: N iteraciones por frame (8 por defecto, escalado por «velocidad») a 256 px de alto; 64 durante el crecimiento inicial.
import { HEAD, PALETTE, NOISE, MARK } from '../core/glsl.js';

const SIM = HEAD + PALETTE + NOISE + MARK + `
uniform sampler2D uSrc; uniform vec2 uTexel; uniform float uTime;
out vec4 o;
`;
const RD = SIM + `
uniform vec3 uPtr, uBreath; uniform float uCursor, uBurst, uBurstR, uSeed; uniform vec2 uBurstAt;
// regímenes (F, k) de la clasificación de Pearson / Munafo
const vec2 MITOSIS = vec2(.0367, .0649), CORAL = vec2(.0545, .062), WORMS = vec2(.078, .061), SOLITONS = vec2(.03, .062);
void main(){
  vec2 c = texture(uSrc, vUv).xy, e = uTexel;
  vec2 lap = .2*(texture(uSrc, vUv + vec2(e.x, 0.)).xy + texture(uSrc, vUv - vec2(e.x, 0.)).xy + texture(uSrc, vUv + vec2(0., e.y)).xy + texture(uSrc, vUv - vec2(0., e.y)).xy)
           + .05*(texture(uSrc, vUv + e).xy + texture(uSrc, vUv - e).xy + texture(uSrc, vUv + vec2(e.x, -e.y)).xy + texture(uSrc, vUv + vec2(-e.x, e.y)).xy) - c;
  vec2 p = vUv*vec2(uAspect, 1.);
  vec3 d = sdfBars(p);
  float far = smoothstep(-.25, .35, fbm(p*1.1 + vec2(uTime*.012, -uTime*.009), 3));
  vec2 fk = mix(SOLITONS, CORAL, far);
  vec3 w = exp(-max(d, 0.)/.07);
  fk = mix(fk, MITOSIS, w.x); fk = mix(fk, CORAL, w.y); fk = mix(fk, WORMS, w.z);
  vec2 dc = p - uPtr.xy; float fc = exp(-dot(dc, dc)/.004)*uPtr.z*uCursor;
  fk = mix(fk, MITOSIS, fc*.85);
  float uvv = c.x*c.y*c.y;
  vec2 n = c + vec2(lap.x - uvv + fk.x*(1. - c.x), .5*lap.y + uvv - (fk.x + fk.y)*c.y);
  float dm = min(d.x, min(d.y, d.z));
  // siembras: contorno de la marca al ritmo de su respiración, cursor, anillo de la ráfaga
  float rim = smoothstep(.012, .004, abs(dm - .008));
  float pulse = dot(step(vec3(.93), uBreath), vec3(1.))*uSeed;
  n.y = max(n.y, rim*.3*pulse);
  n.y = max(n.y, step(.6, fc)*.35*step(.8, noise(p*220. + uTime*30.)));
  n.y = max(n.y, exp(-pow((length(p - uBurstAt) - uBurstR)/.012, 2.))*uBurst*.4);
  if (dm < 0.) n = vec2(1., 0.);                                       // la marca es inerte
  o = vec4(clamp(n, 0., 1.), 0., 1.);
}`;
const INIT = SIM + `
void main(){
  vec2 p = vUv*vec2(uAspect, 1.);
  float dm = sdfMark(p);
  float spots = step(.72, noise(p*38.))*step(.4, noise(p*5. + 3.));     // semillas dispersas
  float rim = smoothstep(.02, .006, abs(dm - .012));                    // y un anillo alrededor de la marca
  float v = max(spots, rim)*.5*step(0., dm);
  o = vec4(1. - v, v, 0., 1.);
}`;
const PACK = SIM + `
uniform float uIntensity;
void main(){
  vec2 e = uTexel;
  float v = texture(uSrc, vUv).y;
  vec2 g = vec2(texture(uSrc, vUv + vec2(e.x, 0.)).y - texture(uSrc, vUv - vec2(e.x, 0.)).y, texture(uSrc, vUv + vec2(0., e.y)).y - texture(uSrc, vUv - vec2(0., e.y)).y);
  float tone = smoothstep(.08, .34, v)*.78*uIntensity;
  o = vec4(tone, g*.012, length(g));                                  // los puntos se deslizan por la pendiente del patrón
}`;

export default {
  name: 'reaction',
  iterations: 8,
  async init(ctx, env) {
    this.p = { RD: await ctx.program(RD), INIT: await ctx.program(INIT), PACK: await ctx.program(PACK) };
  },
  resize(ctx, env) {
    this.sim?.dispose(); this.field?.dispose();
    const h = 256, w = Math.round(h * env.aspect);
    this.sim = ctx.pingpong(w, h, { format: 'RG32F', filter: 'nearest' });
    this.field = ctx.target(w, h, { format: 'RGBA16F' });
    this.res = { sim: `${w}×${h}` };
    this.reset(ctx, env);
  },
  reset(ctx, env) { ctx.draw(this.p.INIT, { ...env.markU() }, this.sim.read); this.growth = 1.4; },
  warming() { return this.growth > 0; },
  frame(ctx, env, dt) {
    const m = env.mark.st;
    if (dt > 0) {
      this.growth = Math.max(0, this.growth - dt);
      const n = this.growth > 0 ? 64 : Math.round(this.iterations * Math.max(.25, env.P.speed));
      const u = { ...env.markU(), uTime: env.time, uPtr: [m.ptr.x, m.ptr.y, m.ptr.on], uBreath: m.breath, uCursor: env.P.cursor,
        uBurst: m.burst ?? 0, uBurstR: Math.min(1.2, m.burstT * .45), uBurstAt: m.burstAt };
      for (let i = 0; i < n; i++) ctx.step(this.p.RD, this.sim, { ...u, uSeed: i === 0 ? 1 : 0 });
    } else if (env.reduced && !this.warm) {
      // reduced-motion: estado final estático — se deja crecer el patrón una vez y no se vuelve a mover
      const u = { ...env.markU(), uTime: 0, uPtr: [0, 0, 0], uBreath: [0, 0, 0], uCursor: 0, uBurst: 0, uBurstR: 0, uBurstAt: [0, 0], uSeed: 0 };
      for (let i = 0; i < 1500; i++) ctx.step(this.p.RD, this.sim, u);
      this.warm = true;
    }
    ctx.draw(this.p.PACK, { ...env.markU(), uSrc: this.sim.read, uTexel: this.sim.texel, uIntensity: env.P.intensity }, this.field);
    return this.field;
  },
};
