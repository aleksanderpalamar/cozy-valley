import { TILE_SIZE } from '../../domain/terrain.js';
import { createSketch, grain } from '../../forest/art/sketch.js';

export const WallPart = Object.freeze({ TOP: 'top', CREST: 'crest', FACE: 'face' });
export const WALL_VARIANTS = 4;

const SIZE = Object.freeze({ width: TILE_SIZE, height: TILE_SIZE });
const LIP = 6;
const STONES = 9;
const PARTS = Object.freeze(Object.values(WallPart));

export const wallTile = (part, variant) => PARTS.indexOf(part) * WALL_VARIANTS + variant;

export const REEF_WALL_SHEET = Object.freeze({
  frame: SIZE,
  columns: WALL_VARIANTS,
  count: PARTS.length * WALL_VARIANTS,
});

const stonesOf = (seed) =>
  Array.from({ length: STONES }, (_, index) => ({
    x: 2 + ((index % 3) + grain(index, 1, seed) * 0.8) * 5,
    y: 2 + (Math.floor(index / 3) + grain(index, 2, seed) * 0.7) * 5.2,
    rx: 2.6 + grain(index, 3, seed) * 1.7,
    ry: 2.2 + grain(index, 4, seed) * 1.2,
  }));

const shadeStone = (across, down) => {
  const slope = across * 0.5 + down;
  if (slope < -0.62) return 't';
  if (slope < -0.1) return 'u';
  return slope < 0.7 ? 'v' : 'w';
};

const stoneAt = (x, y, seed) => {
  const stone = stonesOf(seed).findLast(({ x: left, y: top, rx, ry }) => ((x - left) / rx) ** 2 + ((y - top) / ry) ** 2 <= 1);
  return stone === undefined ? 'w' : shadeStone((x - stone.x) / stone.rx, (y - stone.y) / stone.ry);
};

const mossAt = (x, y, seed) => {
  const patch = grain(Math.floor(x / 4), Math.floor(y / 3), seed + 40);
  if (grain(x, y, seed + 41) > 0.7) return null;
  if (patch > 0.93) return 'c';
  return patch < 0.03 ? 'p' : null;
};

const topInk = (x, y, seed) => mossAt(x, y, seed) ?? stoneAt(x, y, seed);

const crestInk = (x, y, seed) => {
  const edge = 1 + Math.floor(grain(Math.floor(x / 3), 0, seed) * 3);
  if (y < edge) return y === edge - 1 ? 't' : null;
  return y === edge ? 'u' : topInk(x, y, seed);
};

const faceInk = (x, y, seed) => {
  if (y < LIP) return y === LIP - 1 ? 't' : topInk(x, y, seed);
  const hang = LIP + Math.floor(grain(Math.floor(x / 2), 1, seed) * 5);
  if (y < hang && grain(Math.floor(x / 2), 2, seed) > 0.6) return y === hang - 1 ? 'd' : 'c';
  const fold = grain(Math.floor(x / 3), Math.floor(y / 5), seed + 9);
  if (y > 14) return 'K';
  return fold < 0.3 ? 'v' : 'w';
};

const INKS = Object.freeze({ [WallPart.TOP]: topInk, [WallPart.CREST]: crestInk, [WallPart.FACE]: faceInk });

export const drawReefWall = () =>
  PARTS.flatMap((part) =>
    Array.from({ length: WALL_VARIANTS }, (_, variant) => {
      const { width, height, cells, dot } = createSketch(SIZE);
      cells.forEach((__, index) => {
        const [x, y] = [index % width, Math.floor(index / width)];
        dot(x, y, INKS[part](x, y, variant * 7));
      });
      return { name: `${part}-${variant}`, grid: { width, height, cells } };
    }),
  );
