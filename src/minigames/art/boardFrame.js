import { block } from '../../library/art/brushes.js';
import { compose, part } from '../../people/pixelGrid.js';

export const createBackdrop = ({ width, height }, ink, edge) => [
  block(0, 0, width, height, edge),
  block(2, 2, width - 4, height - 4, ink),
];

export const createCursor = ({ x, y, width, height }, ink = 'r') => [
  part(x, y, [ink.repeat(4)]),
  part(x, y, Array(4).fill(ink)),
  part(x + width - 4, y, [ink.repeat(4)]),
  part(x + width - 1, y, Array(4).fill(ink)),
  part(x, y + height - 1, [ink.repeat(4)]),
  part(x, y + height - 4, Array(4).fill(ink)),
  part(x + width - 4, y + height - 1, [ink.repeat(4)]),
  part(x + width - 1, y + height - 4, Array(4).fill(ink)),
];

export const centerIn = ({ x, y, width, height }, rows) =>
  part(
    x + Math.floor((width - rows[0].length) / 2),
    y + Math.floor((height - rows.length) / 2),
    rows,
  );

export const createBoardView = ({ size, parts, spots, label }) => ({
  size,
  spots,
  label,
  draw: () => compose(size, parts),
});
