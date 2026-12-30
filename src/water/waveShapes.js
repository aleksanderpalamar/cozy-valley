import { createSketch, grain } from '../forest/art/sketch.js';
import { WAVE_STEPS } from './swell.js';

export const WAVE_FRAME = Object.freeze({ width: 40, height: 12 });
export const WAVE_SHEET = Object.freeze({ frame: WAVE_FRAME, columns: 4, count: WAVE_STEPS * 2 });
export const WAVE_INKS = Object.freeze({ s: '#ffffff', x: '#cdeffa', y: '#8fd0ea', L: '#2c6a9c' });
export const waveFrameName = (isBig, step) => `${isBig ? 'big' : 'small'}-${step}`;

const GROWTH = Object.freeze([0.3, 0.55, 0.8, 1, 1, 0.9, 0.7, 0.45]);
const FOAM = Object.freeze([0, 0, 0.35, 0.8, 1, 0.7, 0.35, 0]);
const SIZES = Object.freeze({ big: Object.freeze({ half: 18, rise: 5 }), small: Object.freeze({ half: 10, rise: 3 }) });
const BASE = 9;

const drawColumn = (sketch, { x, y, share, step, isThick }) => {
  const isFoamy = Math.abs(share) < FOAM[step] * 0.8 && grain(x, step, 4) < 0.86;
  sketch.dot(x, y, isFoamy ? 's' : 'x');
  if (Math.abs(share) < 0.72) sketch.dot(x, y + 1, isFoamy && isThick ? 'x' : 'y');
  if (Math.abs(share) < 0.5) sketch.dot(x, y + 2, 'L');
  if (step >= 4 && step < 7 && isFoamy && grain(x, step, 9) < 0.3) sketch.dot(x, y - 1 - (x % 2), 's');
};

const drawWave = (isBig, step) => {
  const sketch = createSketch(WAVE_FRAME);
  const { half, rise } = isBig ? SIZES.big : SIZES.small;
  const reach = Math.round(half * GROWTH[step]);
  const middle = WAVE_FRAME.width / 2;
  for (let across = -reach; across <= reach; across += 1) {
    const share = across / reach;
    if (Math.abs(share) > 0.75 && grain(across, step, 6) < 0.35) continue;
    const y = BASE - Math.round(rise * GROWTH[step] * (1 - share ** 2));
    drawColumn(sketch, { x: middle + across, y, share, step, isThick: isBig });
  }
  const { width, height, cells } = sketch;
  return { name: waveFrameName(isBig, step), grid: { width, height, cells } };
};

export const drawWaves = () =>
  [true, false].flatMap((isBig) => Array.from({ length: WAVE_STEPS }, (_, step) => drawWave(isBig, step)));
