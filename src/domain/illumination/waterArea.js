import { TILE_SIZE, Terrain } from '../terrain.js';

export const WATERS = Object.freeze([Terrain.WATER, Terrain.SEA, Terrain.CAVE_WATER]);
const WET = 255;
const CHANNELS = 4;

export const listWaters = ({ terrain }) => WATERS.filter((water) => terrain.some((tiles) => tiles.includes(water)));

export const createWaterFinder = ({ terrain }) => ({ left, right, top, bottom }) => {
  const [firstColumn, lastColumn] = [Math.floor(left / TILE_SIZE), Math.floor(right / TILE_SIZE)];
  for (let row = Math.floor(top / TILE_SIZE); row <= Math.floor(bottom / TILE_SIZE); row += 1) {
    for (let column = firstColumn; column <= lastColumn; column += 1) {
      if (WATERS.includes(terrain[row]?.[column])) return true;
    }
  }
  return false;
};

const colorAt = ({ data, width }, x, y) => {
  const start = (y * width + x) * CHANNELS;
  return data[start + 3] === 0 ? null : (data[start] << 16) | (data[start + 1] << 8) | data[start + 2];
};

const placeOf = (tile, { width }) => {
  const columns = Math.floor(width / TILE_SIZE);
  return { x: (tile % columns) * TILE_SIZE, y: Math.floor(tile / columns) * TILE_SIZE };
};

const eachPixel = (visit) => {
  for (let y = 0; y < TILE_SIZE; y += 1) {
    for (let x = 0; x < TILE_SIZE; x += 1) visit(x, y);
  }
};

const readPalette = (sheet, whole) => {
  const colors = new Set();
  const { x: left, y: top } = placeOf(whole, sheet);
  eachPixel((x, y) => colors.add(colorAt(sheet, left + x, top + y)));
  return colors;
};

const readStencil = (sheet, tile, palette) => {
  const stencil = new Uint8Array(TILE_SIZE * TILE_SIZE);
  const { x: left, y: top } = placeOf(tile, sheet);
  eachPixel((x, y) => {
    if (palette.has(colorAt(sheet, left + x, top + y))) stencil[y * TILE_SIZE + x] = WET;
  });
  return stencil;
};

export const paintWaterMask = ({ columns, rows }, sheet, layers) => {
  const width = columns * TILE_SIZE;
  const mask = new Uint8Array(width * rows * TILE_SIZE);
  layers.forEach(({ tiles, whole }) => {
    const palette = readPalette(sheet, whole);
    const stencils = new Map();
    const stencilOf = (tile) => {
      if (!stencils.has(tile)) stencils.set(tile, readStencil(sheet, tile, palette));
      return stencils.get(tile);
    };
    tiles.forEach((line, row) =>
      line.forEach((tile, column) => {
        if (tile < 0) return;
        const stencil = stencilOf(tile);
        for (let y = 0; y < TILE_SIZE; y += 1) {
          mask.set(stencil.subarray(y * TILE_SIZE, (y + 1) * TILE_SIZE), (row * TILE_SIZE + y) * width + column * TILE_SIZE);
        }
      }),
    );
  });
  return { width, height: rows * TILE_SIZE, mask };
};
