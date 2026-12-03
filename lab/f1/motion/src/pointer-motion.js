// F1.3 · animador con Motion (motion/mini + spring): springs sobre WAAPI, interrumpibles.
import { animate } from 'motion/mini';
import { spring } from 'motion';
import { initPointer } from './pointer-core.js';

const opts = { type: spring, stiffness: 520, damping: 41, mass: 1 };
const xy = (x, y) => `translate3d(${x}px, ${y}px, 0)`;
const running = new Map();
const go = (el, x, y) => { running.get(el)?.stop?.(); running.set(el, animate(el, { transform: xy(x, y) }, opts)); };

export const impl = 'motion';
export const start = () => initPointer({
  jump: (el, x, y) => { el.style.transform = xy(x, y); },
  follow: go,
  magnet: go,
  stop: () => { for (const a of running.values()) a.stop?.(); running.clear(); },
});
