import { raster } from '../../lighthouse/art/raster.js';
import { part } from '../../people/pixelGrid.js';

const COURSE = 5;
const TILE = 8;
const STONE = 11;

const shingleAt = (x, y) => {
  const course = Math.floor(y / COURSE);
  const step = (x + (course % 2) * (TILE / 2)) % TILE;
  switch (y % COURSE) {
    case 0:
      return step === 0 ? 'd' : 'a';
    case 1:
    case 2:
      return step === 0 || step === 5 - (course % 3) ? 'd' : 'c';
    case 3:
      return step === 0 ? 'b' : 'd';
    default:
      return step < 2 || step === TILE - 1 ? 'd' : 'b';
  }
};

export const roofSlope = ({ x, y, width, height, lean }) =>
  raster(x, y, width, height, (column, row) => {
    const edge = Math.round(((height - 1 - row) / (height - 1)) * lean);
    if (column < edge) return '.';
    if (column === edge || row === 0) return 'k';
    return row === 1 ? 'a' : shingleAt(column, row + 1);
  });

export const eave = (x, y, width) => part(x, y, [`k${'r'.repeat(width - 1)}`, `k${'m'.repeat(width - 1)}`, 'k'.repeat(width)]);

const plasterAt = (column, row) => {
  const isScratch = (row === 6 && column % 23 > 17) || (row === 17 && column % 29 > 22);
  return isScratch ? 'f' : 'g';
};

export const plaster = (x, y, width, height) =>
  raster(x, y, width, height, (column, row) => (row === 0 ? 's' : plasterAt(column, row)));

export const post = (x, y, height) => part(x, y, Array(height).fill('komo'));

export const footing = (x, y, width) =>
  raster(x, y, width, 9, (column, row) => {
    if (row === 8 || column === 0) return 'k';
    const offset = row < 4 ? 0 : STONE / 2 + 0.5;
    if ((column + offset) % STONE === 0) return 'z';
    return 'xyyvxyyz'[row];
  });

export const WINDOW = Object.freeze([
  'kkkkkkkkkkkkkk',
  'kttttttttttttk',
  'ktaauumouuaatk',
  'ktaauumouuaatk',
  'ktaauumouuaatk',
  'ktaannmonnaatk',
  'ktoooooooooook',
  'ktnnnnmonnnntk',
  'ktnnnnmonnnntk',
  'kiipiinipiiljk',
  'jlijljlijljijl',
  'koooooooooooook',
  'koooooooooooook',
  'kkkkkkkkkkkkkkk',
]);

export const gable = ({ x, y, half, wall, band }) =>
  raster(x, y, half * 2 + 1, half + band, (column, row) => {
    const away = Math.abs(column - half);
    const depth = row - away;
    if (depth < 0) return '.';
    if (depth === 0) return 'k';
    if (depth <= band) return ['r', 'a', 'c', 'c', 'd', 'b', 'k'][Math.min(depth - 1, 6)];
    return away > wall ? '.' : 'g';
  });

export const snowCap = (x, y, width, drops) =>
  raster(x, y, width, 6, (column, row) => {
    const depth = 3 + drops[column % drops.length];
    if (row >= depth) return '.';
    return row === depth - 1 ? 'N' : 'S';
  });
