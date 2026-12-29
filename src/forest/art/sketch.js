export const createSketch = ({ width, height }) => {
  const cells = Array(width * height).fill(null);
  const isInside = (x, y) => x >= 0 && x < width && y >= 0 && y < height;
  return {
    width,
    height,
    cells,
    read: (x, y) => (isInside(x, y) ? cells[y * width + x] : null),
    dot(x, y, ink) {
      if (isInside(x, y)) cells[y * width + x] = ink;
    },
  };
};

const MIX = 2654435761;

export const grain = (x, y, seed = 0) => {
  const mixed = Math.imul((x + 31) * 73856093 ^ (y + 17) * 19349663 ^ (seed + 7) * 83492791, MIX);
  return ((mixed ^ (mixed >>> 15)) >>> 0) / 2 ** 32;
};

export const eachIn = ({ x, y, rx, ry }, visit) => {
  for (let row = Math.floor(y - ry); row <= Math.ceil(y + ry); row += 1) {
    for (let column = Math.floor(x - rx); column <= Math.ceil(x + rx); column += 1) {
      const across = (column - x) / rx;
      const down = (row - y) / ry;
      if (across ** 2 + down ** 2 <= 1) visit(column, row, across, down);
    }
  }
};

export const drawRows = (sketch, x, y, rows) =>
  rows.forEach((row, down) =>
    [...row].forEach((ink, right) => {
      if (ink !== '.') sketch.dot(x + right, y + down, ink);
    }),
  );
