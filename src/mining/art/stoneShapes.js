import { part } from '../../people/pixelGrid.js';

export const STONE_FRAME = Object.freeze({ width: 34, height: 40 });

const FLOOR = STONE_FRAME.height - 2;

export const stand = (rows, shift = 0, rise = 0) =>
  part(Math.floor((STONE_FRAME.width - rows[0].length) / 2) + shift, FLOOR - rows.length - rise, rows);

export const lay = (rows) =>
  part(Math.floor((STONE_FRAME.width - rows[0].length) / 2), STONE_FRAME.height - rows.length, rows);

const FACETS = Object.freeze({ left: 'w', body: 'l', shade: 'm', edge: 'd' });

const facetRow = (width) => {
  if (width === 1) return FACETS.left;
  if (width === 2) return `${FACETS.left}${FACETS.shade}`;
  const shaded = Math.max(1, Math.floor(width / 3));
  return `${FACETS.left}${FACETS.body.repeat(width - 1 - shaded)}${FACETS.shade.repeat(shaded - 1)}${FACETS.edge}`;
};

export const point = (width, height) =>
  Array.from({ length: height }, (_, row) => {
    const size = Math.min(width, row * 2 + (width % 2 === 0 ? 2 : 1));
    const margin = '.'.repeat((width - size) / 2);
    return `${margin}${facetRow(size)}${margin}`;
  });
