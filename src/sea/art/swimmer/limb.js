import { part } from '../../../people/pixelGrid.js';

const STEP = 0.5;
const CLEAR = '.';

const keyOf = (x, y) => `${x},${y}`;

const walk = ([fromX, fromY], [toX, toY]) => {
  const steps = Math.max(1, Math.ceil(Math.hypot(toX - fromX, toY - fromY) / STEP));
  return Array.from({ length: steps + 1 }, (_, step) => [
    fromX + ((toX - fromX) * step) / steps,
    fromY + ((toY - fromY) * step) / steps,
  ]);
};

const stamp = (pixels, [x, y], width, ramp) => {
  const [left, top] = [Math.round(x - (width - 1) / 2), Math.round(y - (width - 1) / 2)];
  for (let down = 0; down < width; down += 1) {
    for (let right = 0; right < width; right += 1) pixels.set(keyOf(left + right, top + down), ramp);
  }
};

const inkAt = (pixels, x, y) => {
  const ramp = pixels.get(keyOf(x, y));
  if (ramp === undefined) return CLEAR;
  const [dark, middle, light] = ramp;
  if (!pixels.has(keyOf(x, y - 1))) return light;
  return pixels.has(keyOf(x, y + 1)) ? middle : dark;
};

const toPart = (pixels) => {
  const places = [...pixels.keys()].map((key) => key.split(',').map(Number));
  const [columns, rows] = [places.map(([x]) => x), places.map(([, y]) => y)];
  const [left, top] = [Math.min(...columns), Math.min(...rows)];
  const [width, height] = [Math.max(...columns) - left + 1, Math.max(...rows) - top + 1];
  return part(
    left,
    top,
    Array.from({ length: height }, (_, down) =>
      Array.from({ length: width }, (__, right) => inkAt(pixels, left + right, top + down)).join(''),
    ),
  );
};

export const limb = (joints, ramps, width = 3) => {
  const pixels = new Map();
  ramps.forEach((ramp, index) =>
    walk(joints[index], joints[index + 1]).forEach((spot) => stamp(pixels, spot, width, ramp)),
  );
  return toPart(pixels);
};
