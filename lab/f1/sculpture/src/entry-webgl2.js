// F1.2 · B · WebGL2 puro. Misma geometría, cámara y comportamiento que A (common.js).
// Sombreado propio: Lambert + GGX (rugosidad 0.55) para la luz principal y el relleno,
// un ambiente hemisférico que aproxima el entorno de estudio y una capa de barniz suave.
import { geometry, AXIS, run, barColors, hex, norm } from './common.js';

const VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN;
uniform mat4 uVP; uniform vec2 uOff; out vec3 vN;
void main(){ vN=aN; gl_Position=uVP*vec4(aP+vec3(uOff,0.),1.); }`;
const FS = `#version 300 es
precision highp float;
in vec3 vN; uniform vec3 uC, uK, uV; uniform float uFlat, uExp; out vec4 o;
const vec3 F=vec3(-.802,-.267,.535);
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d);}
vec3 lit(vec3 n,vec3 l,float I,float r){float nl=max(dot(n,l),0.);vec3 h=normalize(l+uV);float nh=max(dot(n,h),0.);
 return I*nl*(uC/3.14159+vec3(.04)*ggx(nh,r*r)*.25);}
void main(){
 if(uFlat>.5){o=vec4(.0012,.0012,.0012,1.);}else{
 vec3 n=normalize(vN);
 vec3 c=lit(n,uK,2.4,.55)+lit(n,F,.45,.55);
 c+=uC*mix(.32,.62,n.y*.5+.5)*.9;                              // ambiente (entorno de estudio)
 float fr=pow(1.-max(dot(n,uV),0.),5.);
 c+=vec3(.04+.96*fr)*.18*mix(.5,1.,n.y*.5+.5);                 // reflejo especular del entorno
 vec3 hk=normalize(uK+uV); c+=vec3(.15*.04)*ggx(max(dot(n,hk),0.),.25)*max(dot(n,uK),0.)*2.4; // barniz
 o=vec4(c*uExp,1.);}
 o.rgb=mix(o.rgb*12.92,1.055*pow(o.rgb,vec3(1./2.4))-.055,step(.0031308,o.rgb));
}`;

// exposición calibrada para que la cara frontal reproduzca el violet de marca (#6B6AF4)
export const EXPOSURE = 0.78;
export function mount(canvas, opts = {}) {
  const GEOMETRY = geometry(opts.bevel);
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!opts.flat, powerPreference: 'default' });
  if (!gl) throw new Error('sin WebGL2');
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  const U = Object.fromEntries(['uVP', 'uOff', 'uC', 'uK', 'uV', 'uFlat', 'uExp'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  const colors = barColors(opts.color).map(hex);
  const bufs = [];
  const vaos = GEOMETRY.map((g) => {
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    for (const [loc, data] of [[0, g.positions], [1, g.normals]]) {
      const b = gl.createBuffer(); bufs.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
    }
    const ib = gl.createBuffer(); bufs.push(ib); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.indices, gl.STATIC_DRAW);
    return { vao, n: g.indices.length };
  });
  gl.bindVertexArray(null);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  let vp, viewDir;

  const api = {
    geo: GEOMETRY,
    gl,
    resize(w, h, dpr, st) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height); vp = st.vp; viewDir = norm(st.cam.dir);
    },
    render(st) {
      st.gpu?.begin();
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniformMatrix4fv(U.uVP, false, vp);
      gl.uniform3fv(U.uK, norm([st.light[0] * 3, st.light[1] * 3 + 0.5, 4]));
      gl.uniform3fv(U.uV, viewDir); gl.uniform1f(U.uFlat, opts.flat ? 1 : 0); gl.uniform1f(U.uExp, opts.exposure ?? EXPOSURE);
      for (let i = 0; i < 3; i++) {
        gl.uniform2f(U.uOff, AXIS[0] * st.off[i], AXIS[1] * st.off[i]);
        gl.uniform3fv(U.uC, colors[i]);
        gl.bindVertexArray(vaos[i].vao); gl.drawElements(gl.TRIANGLES, vaos[i].n, gl.UNSIGNED_INT, 0);
      }
      gl.bindVertexArray(null);
      st.gpu?.end();
    },
    dispose() {
      for (const v of vaos) gl.deleteVertexArray(v.vao);
      for (const b of bufs) gl.deleteBuffer(b);
      gl.deleteProgram(prog); gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
  const ctl = run(canvas, api, opts);
  return { ...ctl, gl, renderer: 'webgl2' };
}
