import { grain } from '../../forest/art/sketch.js';

export const WEB_SIZE = Object.freeze({ width: 128, height: 128 });
export const SHAFT_SIZE = Object.freeze({ width: 96, height: 200 });

export const BUBBLE_SIZE = Object.freeze({ width: 7, height: 7 });
export const RIPPLE_SIZE = Object.freeze({ width: 40, height: 14 });

const CELL = 16;
const CELLS = WEB_SIZE.width / CELL;
const LINE = 2.1;
const SOFT_LINE = 4.2;
const LEVELS = 4;
const LEAN = 0.42;

const wrap = (value) => ((value % CELLS) + CELLS) % CELLS;

const seedIn = (column, row) => ({
  x: (column + 0.15 + grain(wrap(column), wrap(row), 5) * 0.7) * CELL,
  y: (row + 0.15 + grain(wrap(column), wrap(row), 9) * 0.7) * CELL,
});

const nearestTwo = (x, y) => {
  const [column, row] = [Math.floor(x / CELL), Math.floor(y / CELL)];
  let [first, second] = [Infinity, Infinity];
  for (let index = 0; index < 25; index += 1) {
    const seed = seedIn(column + (index % 5) - 2, row + Math.floor(index / 5) - 2);
    const distance = Math.hypot(x - seed.x, (y - seed.y) * 1.25);
    if (distance < first) [first, second] = [distance, first];
    else if (distance < second) second = distance;
  }
  return second - first;
};

const step = (value) => Math.round(Math.min(1, Math.max(0, value)) * LEVELS) / LEVELS;

const patchAt = (x, y) => {
  const [turnX, turnY] = [(x / WEB_SIZE.width) * Math.PI * 2, (y / WEB_SIZE.height) * Math.PI * 2];
  return 0.62 + 0.38 * Math.sin(turnX + Math.sin(turnY) * 1.4) * Math.cos(turnY * 2 + Math.sin(turnX));
};

export const webAt = (x, y) => {
  const gap = nearestTwo(x, y);
  return step((gap < LINE ? 1 : (SOFT_LINE - gap) / SOFT_LINE) * patchAt(x, y));
};

export const shaftAt = (x, y) => {
  const { width, height } = SHAFT_SIZE;
  const down = y / height;
  const middle = width - 16 - y * LEAN * (width / height) * 1.3;
  const half = 7 + down * 9;
  const across = Math.abs(x - middle) / half;
  if (across >= 1) return 0;
  const strand = 0.75 + 0.25 * Math.sin((x - middle) * 0.8);
  return (1 - across) ** 0.8 * strand * (1 - down) ** 1.1;
};

export const bubbleAt = (x, y) => {
  const reach = Math.hypot(x - 3, y - 3);
  if (reach > 3.3) return 0;
  if (x === 2 && y === 2) return 1;
  return reach > 2.2 ? 0.75 : 0.18;
};

export const rippleAt = (x, y) => {
  const reach = Math.hypot((x - 19.5) / 19.5, (y - 6.5) / 6.5);
  const isBroken = Math.floor(x / 5) % 4 === 1;
  if (reach > 1 || isBroken) return 0;
  return reach > 0.86 ? 0.75 : 0;
};
