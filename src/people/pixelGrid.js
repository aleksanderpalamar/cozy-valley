const CLEAR = '.';
const CHANNELS = 4;
const OPAQUE = 255;

export const part = (x, y, rows) => Object.freeze({ x, y, rows: Object.freeze(rows) });

export const move = ({ x, y, rows }, right, down = 0) => part(x + right, y + down, rows);

export const dye = ({ x, y, rows }, inks) =>
  part(
    x,
    y,
    rows.map((row) => [...row].map((ink) => inks[ink] ?? ink).join('')),
  );

export const shorten = ({ x, y, rows }, height) =>
  part(x, y + height, [...rows.slice(0, rows.length - 1 - height), rows.at(-1)]);

export const trimAbove = ({ x, y, rows }, line) =>
  part(x, Math.max(y, line), rows.slice(Math.max(line - y, 0)));

const createCells = (width, height) => Array(width * height).fill(null);

export const compose = ({ width, height }, parts) => {
  const cells = createCells(width, height);
  parts.forEach(({ x, y, rows }) =>
    rows.forEach((row, down) =>
      [...row].forEach((ink, right) => {
        const [column, line] = [x + right, y + down];
        const isInside = column >= 0 && column < width && line >= 0 && line < height;
        if (ink !== CLEAR && isInside) cells[line * width + column] = ink;
      }),
    ),
  );
  return { width, height, cells };
};

export const overlay = (below, above, down = 0) => ({
  ...below,
  cells: below.cells.map((cell, index) => above.cells[index - down * below.width] ?? cell),
});

export const crop = ({ width, cells }, { x, y, columns, rows }) =>
  part(
    x,
    y,
    Array.from({ length: rows }, (_, down) => {
      const start = (y + down) * width + x;
      return cells
        .slice(start, start + columns)
        .map((cell) => cell ?? CLEAR)
        .join('');
    }),
  );

export const outline = ({ width, height, cells }, ink) => {
  const inkAt = (column, row) =>
    column >= 0 && column < width && row >= 0 && row < height ? cells[row * width + column] : null;
  const touches = (column, row) =>
    [
      [column - 1, row],
      [column + 1, row],
      [column, row - 1],
      [column, row + 1],
    ].some(([x, y]) => inkAt(x, y) !== null);
  return {
    width,
    height,
    cells: cells.map((cell, index) => {
      if (cell !== null) return cell;
      return touches(index % width, Math.floor(index / width)) ? ink : null;
    }),
  };
};

export const mirror = ({ width, height, cells }) => ({
  width,
  height,
  cells: cells.map((_, index) => cells[index - 2 * (index % width) + width - 1]),
});

const readPair = (color, start) => Number.parseInt(color.slice(start, start + 2), 16);
const readColor = (color) => [
  ...[1, 3, 5].map((start) => readPair(color, start)),
  color.length > 7 ? readPair(color, 7) : OPAQUE,
];

export const toPixels = ({ width, height, cells }, palette) => {
  const pixels = new Uint8ClampedArray(width * height * CHANNELS);
  const colors = new Map(
    Object.entries(palette).map(([ink, color]) => [ink, readColor(color)]),
  );
  cells.forEach((cell, index) => {
    if (cell !== null) pixels.set(colors.get(cell), index * CHANNELS);
  });
  return pixels;
};
