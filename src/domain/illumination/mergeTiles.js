import { TILE_SIZE } from '../terrain.js';

const findRuns = (cells) => {
  const runs = [];
  cells.forEach((value, column) => {
    const last = runs.at(-1);
    if (value === null) return;
    if (last?.value === value && last.end === column) last.end = column + 1;
    else runs.push({ value, start: column, end: column + 1 });
  });
  return runs;
};

export const mergeTiles = (grid) => {
  const areas = [];
  let open = new Map();
  grid.forEach((cells, row) => {
    const next = new Map();
    findRuns(cells).forEach(({ value, start, end }) => {
      const key = `${value},${start},${end}`;
      const area = open.get(key) ?? {
        value,
        left: start * TILE_SIZE,
        right: end * TILE_SIZE,
        top: row * TILE_SIZE,
      };
      area.bottom = (row + 1) * TILE_SIZE;
      if (!open.has(key)) areas.push(area);
      next.set(key, area);
    });
    open = next;
  });
  return areas;
};
