import { doOverlap } from './boxIndex.js';

export const AO_CELL = 4;
const REACH = 12;
const FULL_HEIGHT = 20;
const LIT = 255;
const UNDERNEATH = 0.8;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

const toCells = ({ left, top, right, bottom }, { width, height }) => ({
  left: clamp(Math.floor(left / AO_CELL), 0, width),
  right: clamp(Math.ceil(right / AO_CELL), 0, width),
  top: clamp(Math.floor(top / AO_CELL), 0, height),
  bottom: clamp(Math.ceil(bottom / AO_CELL), 0, height),
});

const grow = ({ left, top, right, bottom }, margin) => ({
  left: left - margin,
  top: top - margin,
  right: right + margin,
  bottom: bottom + margin,
});

const listSteps = (directions) =>
  Array.from({ length: directions }, (_, index) => (index / directions) * Math.PI * 2).flatMap((angle) =>
    [AO_CELL, REACH / 2, REACH].map((distance) => ({
      x: Math.round((Math.cos(angle) * distance) / AO_CELL),
      y: Math.round((Math.sin(angle) * distance) / AO_CELL),
      weight: (1 - distance / (REACH + AO_CELL)) / directions,
    })),
  );

const fillWith = ({ heights, masses }, width, boxes, area) => {
  for (let row = area.top; row < area.bottom; row += 1) {
    [heights, masses].forEach((grid) => grid.fill(0, row * width + area.left, row * width + area.right));
  }
  boxes.forEach(({ height, isMass = false, ...box }) => {
    const cells = toCells(box, { width, height: heights.length / width });
    const level = Math.min(1, height / FULL_HEIGHT);
    for (let row = Math.max(cells.top, area.top); row < Math.min(cells.bottom, area.bottom); row += 1) {
      for (let column = Math.max(cells.left, area.left); column < Math.min(cells.right, area.right); column += 1) {
        const index = row * width + column;
        heights[index] = Math.max(heights[index], level);
        if (isMass) masses[index] = 1;
      }
    }
  });
};

export const createOcclusionMap = (world, directions) => {
  const [width, height] = [world.width, world.height].map((size) => Math.ceil(size / AO_CELL));
  const steps = listSteps(directions);
  const grids = { heights: new Float32Array(width * height), masses: new Uint8Array(width * height) };
  const { heights, masses } = grids;
  const shades = new Uint8Array(width * height).fill(LIT);

  const shadeAt = (column, row) => {
    const own = heights[row * width + column];
    if (own > 0) return masses[row * width + column] === 1 ? 0 : own * UNDERNEATH;
    let sum = 0;
    for (const { x, y, weight } of steps) {
      const across = column + x;
      const down = row + y;
      const isInside = across >= 0 && across < width && down >= 0 && down < height;
      if (isInside) sum += heights[down * width + across] * weight;
    }
    return sum;
  };

  const repaint = (area) => {
    for (let row = area.top; row < area.bottom; row += 1) {
      for (let column = area.left; column < area.right; column += 1) {
        shades[row * width + column] = Math.round(LIT * (1 - Math.min(1, shadeAt(column, row))));
      }
    }
  };

  return {
    width,
    height,
    shades,
    refresh(boxes, changed) {
      changed.forEach((box) => {
        const area = grow(box, AO_CELL);
        fillWith(grids, width, boxes.filter((other) => doOverlap(other, area)), toCells(area, { width, height }));
      });
      changed.forEach((box) => repaint(toCells(grow(box, REACH + AO_CELL), { width, height })));
    },
    rebuild(boxes) {
      const everything = { left: 0, top: 0, right: width, bottom: height };
      fillWith(grids, width, boxes, everything);
      repaint(everything);
    },
  };
};
