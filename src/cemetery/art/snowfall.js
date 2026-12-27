import { GRAVE_SHAPES } from './graveShapes.js';

const SNOW = 'S';
const SNOW_COLOR = '#eef3fb';
const OUTLINE = 'K';
const SNOW_DEPTH = 2;

const isBody = (ink) => ink !== null && ink !== OUTLINE;

const findTop = ({ width, height, cells }, column) =>
  Array.from({ length: height }, (_, row) => row).find((row) => isBody(cells[row * width + column])) ?? height;

const coverTops = (grid) => {
  const tops = Array.from({ length: grid.width }, (_, column) => findTop(grid, column));
  const isCovered = (index) => {
    const row = Math.floor(index / grid.width);
    const top = tops[index % grid.width];
    return row >= top && row < top + SNOW_DEPTH;
  };
  return { ...grid, cells: grid.cells.map((ink, index) => (isBody(ink) && isCovered(index) ? SNOW : ink)) };
};

export const settleSnow = (drawing) =>
  drawing.type in GRAVE_SHAPES ? { ...drawing, grid: coverTops(drawing.grid) } : drawing;

export const withSnow = (inks) => ({ ...inks, [SNOW]: SNOW_COLOR });
