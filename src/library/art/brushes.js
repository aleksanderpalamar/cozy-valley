import { compose, crop, outline, part } from '../../people/pixelGrid.js';
import { OUTLINE_INK } from './inks.js';

const widthOf = (rows) => Math.max(...rows.map((row) => row.length));

export const block = (x, y, width, height, ink) =>
  part(x, y, Array(height).fill(ink.repeat(width)));

export const sprite = (...rows) => {
  const size = { width: widthOf(rows) + 2, height: rows.length + 2 };
  const drawn = outline(compose(size, [part(1, 1, rows)]), OUTLINE_INK);
  return crop(drawn, { x: 0, y: 0, columns: size.width, rows: size.height }).rows;
};

export const put = (rows, x, y) => part(x, y, rows);

export const lineUp = (rows, { x, y, columns, lines = 1, stepX, stepY = 0 }) =>
  Array.from({ length: columns * lines }, (_, index) =>
    put(rows, x + (index % columns) * stepX, y + Math.floor(index / columns) * stepY),
  );
