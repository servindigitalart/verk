// F1.3 · animador vanilla: un spring propio (semi-implícito) sobre un único rAF que se detiene al converger.
import { initPointer } from './pointer-core.js';

const K = 520, C = 2 * Math.sqrt(K) * 0.9; // rigidez y amortiguación (casi crítica, sin rebote visible)
const springs = new Map(); // el → { x, y, vx, vy, tx, ty }
let raf = 0, last = 0;

function tick(t) {
  const dt = Math.min(0.032, last ? (t - last) / 1000 : 1 / 60); last = t; raf = 0;
  let moving = false;
  for (const [el, s] of springs) {
    for (const a of ['x', 'y']) {
      const v = a === 'x' ? 'vx' : 'vy', ta = a === 'x' ? 'tx' : 'ty';
      s[v] += (K * (s[ta] - s[a]) - C * s[v]) * dt; s[a] += s[v] * dt;
    }
    if (Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) < 0.05 && Math.abs(s.vx) + Math.abs(s.vy) < 0.05) { s.x = s.tx; s.y = s.ty; s.vx = s.vy = 0; }
    else moving = true;
    el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0)`;
  }
  if (moving) raf = requestAnimationFrame(tick); else last = 0;
}
const set = (el, x, y, snap) => {
  const s = springs.get(el) ?? { x, y, vx: 0, vy: 0 };
  s.tx = x; s.ty = y; if (snap) { s.x = x; s.y = y; s.vx = s.vy = 0; }
  springs.set(el, s); if (!raf) raf = requestAnimationFrame(tick);
};

export const impl = 'vanilla';
export const start = () => initPointer({
  jump: (el, x, y) => set(el, x, y, true),
  follow: (el, x, y) => set(el, x, y),
  magnet: (el, dx, dy) => set(el, dx, dy),
  stop: () => { cancelAnimationFrame(raf); raf = 0; springs.clear(); },
});
