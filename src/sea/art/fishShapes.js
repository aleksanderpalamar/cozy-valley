import { drawRows, grain } from '../../forest/art/sketch.js';

export const MIDDLE = Object.freeze({ x: 24, y: 16 });

const TAILS = Object.freeze({
  soft: Object.freeze([0, 0.55, 0.75, 0.75]),
  fork: Object.freeze([0, 0.4, 0.8, 1.1]),
});

const profile = (share, height) => (height / 2) * Math.sin(Math.PI * share ** 1.25) ** 0.75;

const drawTail = (sketch, { x, height, tail, fin }, isFlicked) => {
  const reach = TAILS[tail];
  reach.forEach((share, step) => {
    const spread = Math.round(height * 0.5 * share * (isFlicked ? 0.55 : 1));
    for (let y = -spread; y <= spread; y += 1) {
      const isNotch = tail === 'fork' && step > 1 && Math.abs(y) < spread - 1;
      if (!isNotch) sketch.dot(x - step, MIDDLE.y + y, y > spread * 0.4 ? fin[1] : fin[0]);
    }
  });
};

const drawFins = (sketch, { left, length, height, fin }) => {
  const top = Math.round(MIDDLE.y - height / 2);
  const wide = Math.max(2, Math.round(length * 0.42));
  for (let step = 0; step < wide; step += 1) {
    sketch.dot(left + Math.round(length * 0.28) + step, top - 1, fin[step % 2]);
    if (step < wide * 0.6 && height > 6) sketch.dot(left + Math.round(length * 0.24) + step, MIDDLE.y + Math.round(height / 2) + 1, fin[1]);
  }
};

const drawBody = (sketch, { left, length, height, tones, mark }) => {
  for (let step = 0; step < length; step += 1) {
    const half = profile((step + 0.5) / length, height);
    for (let y = Math.ceil(-half); y <= half; y += 1) {
      const down = y / (height / 2);
      const tone = down < -0.35 ? tones[0] : down < 0.45 ? tones[1] : tones[2];
      const share = step / length;
      sketch.dot(left + step, MIDDLE.y + y, mark?.({ share, step, down, y }) ?? tone);
    }
  }
};

export const fish = (details) => [false, true].map((isFlicked) => (sketch) => {
  const { length, height } = details;
  const left = Math.round(MIDDLE.x - length / 2) + 1;
  const eye = { x: left + Math.round(length * 0.78), y: MIDDLE.y - Math.max(0, Math.round(height * 0.12)) };
  drawTail(sketch, { ...details, x: left }, isFlicked);
  drawFins(sketch, { ...details, left });
  drawBody(sketch, { ...details, left });
  sketch.dot(eye.x, eye.y, 'K');
  if (height > 6) {
    sketch.dot(eye.x - 1, eye.y, 'I');
    sketch.dot(eye.x, eye.y - 1, 'K');
    sketch.dot(eye.x - 1, eye.y - 1, 'I');
    drawRows(sketch, left + Math.round(length * 0.48), MIDDLE.y + (isFlicked ? 1 : 0), [details.fin.join('')]);
  }
});

const stripes = (every, ink) => ({ step, share }) => (share > 0.12 && share < 0.86 && step % every === 1 ? ink : null);
const spots = (ink, chance, seed) => ({ step, y }) => (grain(step, y, seed) < chance ? ink : null);

export const FISH_KINDS = Object.freeze({
  sergeant: { length: 11, height: 8, tail: 'fork', tones: ['f', 'E', 's'], fin: ['f', 'g'], mark: stripes(3, 'w') },
  silverside: { length: 10, height: 3, tail: 'fork', tones: ['z', 's', 't'], fin: ['t', 'u'], mark: null },
  parrot: { length: 19, height: 9, tail: 'soft', tones: ['z', 'y', 'x'], fin: ['j', 'l'], mark: ({ share, step, y }) => (share > 0.9 ? 'E' : (step + y) % 4 === 0 ? 'z' : null) },
  butterfly: { length: 10, height: 10, tail: 'soft', tones: ['f', 's', 'I'], fin: ['f', 'g'], mark: ({ share, down }) => (share > 0.74 && share < 0.86 ? 'K' : share < 0.24 && down < -0.1 ? 'K' : share < 0.3 ? 'f' : null) },
  tang: { length: 13, height: 8, tail: 'soft', tones: ['L', 'J', 'M'], fin: ['f', 'g'], mark: ({ share, down }) => (share > 0.2 && share < 0.66 && Math.abs(down + 0.1) < 0.24 ? 'w' : null) },
  grouper: { length: 29, height: 15, tail: 'soft', tones: ['B', 'A', 'F'], fin: ['B', 'C'], mark: spots('C', 0.17, 4) },
  jack: { length: 18, height: 8, tail: 'fork', tones: ['v', 't', 's'], fin: ['f', 'g'], mark: ({ share }) => (share > 0.74 && share < 0.78 ? 'u' : null) },
  lantern: { length: 9, height: 4, tail: 'fork', tones: ['w', 'v', 'y'], fin: ['v', 'w'], mark: ({ step, down }) => (down > 0.3 && step % 2 === 0 ? 'x' : null) },
});
