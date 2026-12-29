import { eachIn, grain } from './sketch.js';

const TONES = Object.freeze(['a', 'b', 'c', 'd', 'e']);
const STEPS = Object.freeze([0.62, 0.24, -0.16, -0.55]);
const ROUGHNESS = 0.34;

const toneAt = (light) => {
  const index = STEPS.findIndex((step) => light > step);
  return TONES[index === -1 ? TONES.length - 1 : index];
};

export const drawClump = (sketch, { x, y, rx, ry, shade = 0, seed = 0 }) =>
  eachIn({ x, y, rx, ry }, (column, row, across, down) => {
    const tuft = grain(Math.floor((column + row) / 2), Math.floor((row - column) / 3), seed) - 0.5;
    const isFrayed = across ** 2 + down ** 2 > 0.82 && grain(column, row, seed) < 0.4;
    if (isFrayed) return;
    sketch.dot(column, row, toneAt(-across * 0.55 - down * 0.85 - shade + tuft * ROUGHNESS));
  });

export const drawCrown = (sketch, clumps, seed) =>
  clumps.forEach(([x, y, rx, ry, shade = 0], index) =>
    drawClump(sketch, { x, y, rx, ry, shade, seed: seed + index }),
  );

export const drawTrunk = (sketch, { x, top, bottom, width, flare = 2, lean = 0 }) => {
  for (let row = top; row <= bottom; row += 1) {
    const toGround = bottom - row;
    const spread = toGround < flare * 2 ? flare - Math.floor(toGround / 2) : 0;
    const shift = Math.round((lean * toGround) / (bottom - top));
    const left = x - Math.floor(width / 2) - spread + shift;
    const right = left + width + spread * 2;
    for (let column = left; column < right; column += 1) {
      const share = (column - left) / (right - left);
      const isGroove = grain(column, Math.floor(row / 4), 3) < 0.16;
      const lit = share < 0.28 ? 't' : share < 0.68 ? 'n' : 'u';
      sketch.dot(column, row, isGroove ? 'u' : lit);
    }
  }
};

const drawFrond = (sketch, { x, y, side, reach, rise, sag }) => {
  const steps = Math.max(4, Math.round(reach * Math.max(Math.abs(side), 0.45) * 1.5));
  for (let step = 0; step <= steps; step += 1) {
    const share = step / steps;
    const column = Math.round(x + side * reach * share);
    const row = Math.round(y - rise * Math.sin(share * Math.PI * 0.62) + sag * share ** 3);
    const isLeaflet = step % 2 === 1 && share > 0.15;
    if (isLeaflet) {
      sketch.dot(column, row - 1, 'b');
      sketch.dot(column, row + 1, 'c');
      if (share < 0.8) sketch.dot(column, row + 2, 'd');
    }
    sketch.dot(column, row, share < 0.2 ? 'd' : side > 0.3 ? 'b' : 'a');
  }
};

export const drawFronds = (sketch, { x, y, reach, drop, count }) =>
  Array.from({ length: count }, (_, index) => (index / (count - 1)) * 2 - 1)
    .toSorted((first, second) => Math.abs(first) - Math.abs(second))
    .forEach((side) =>
      drawFrond(sketch, {
        x,
        y,
        side,
        reach,
        rise: drop * (1.5 - Math.abs(side) * 0.75),
        sag: drop * (0.25 + Math.abs(side) * 0.9),
      }),
    );
