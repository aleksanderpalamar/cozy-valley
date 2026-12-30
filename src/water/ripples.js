import { listRingPixels } from './pixelRing.js';

const LIGHT = 0xdff6ff;
const FLATNESS = 0.42;
const FADE = 0.75;

export const rippleAt = ({ x, y, size, seconds, age }) => {
  const progress = age / seconds;
  const rx = 2 + (size - 2) * (1 - (1 - progress) ** 2);
  return { x, y, rx, ry: rx * FLATNESS, gap: Math.floor(progress * 5), alpha: FADE * (1 - progress) };
};

export const createRipples = (scene, depth) => {
  const ink = scene.add.graphics().setDepth(depth);
  let rings = [];

  const draw = (ring) => {
    const shape = rippleAt(ring);
    ink.fillStyle(LIGHT, shape.alpha);
    listRingPixels(shape).forEach(({ x, y }) => ink.fillRect(x, y, 1, 1));
  };

  return {
    add({ x, y, size = 14, seconds = 1.1, delay = 0 }) {
      rings.push({ x, y, size, seconds, age: -delay });
    },
    update(seconds) {
      if (rings.length === 0) return;
      rings = rings.map((ring) => ({ ...ring, age: ring.age + seconds })).filter(({ age, seconds: life }) => age < life);
      ink.clear();
      rings.filter(({ age }) => age >= 0).forEach(draw);
    },
  };
};
