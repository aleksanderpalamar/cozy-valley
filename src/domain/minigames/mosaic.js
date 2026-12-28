import { createFillGame } from './fillGame.js';

export const Shell = Object.freeze({ CREAM: 'cream', ROSE: 'rose', BLUE: 'blue' });
export const MOSAIC_COLUMNS = 7;

const SHELLS = Object.freeze({ c: Shell.CREAM, r: Shell.ROSE, b: Shell.BLUE, '.': null });
const MIDDLE = Math.floor(MOSAIC_COLUMNS / 2);

const drawing = (name, ...halves) => {
  const rows = halves.map((half) => [...half, ...[...half.slice(0, MIDDLE)].reverse()]);
  const cells = rows.flat().map((mark) => SHELLS[mark]);
  const blanks = cells.flatMap((shell, index) =>
    shell !== null && index % MOSAIC_COLUMNS > MIDDLE ? [index] : [],
  );
  return Object.freeze({ name, cells: Object.freeze(cells), blanks: Object.freeze(blanks) });
};

export const MOSAIC_ROUNDS = Object.freeze([
  drawing('Sol', 'r..c', '.rcc', 'ccbb', '.rcc', 'r..c'),
  drawing('Borboleta', 'rr.b', 'rcrb', '.brb', 'bcrb', 'bb.b'),
  drawing('Flor do mar', '.r.r', 'rcbr', '.bcb', 'rcbr', '.r.r'),
]);

export const mosaic = createFillGame({
  rounds: MOSAIC_ROUNDS,
  symbols: Object.freeze(Object.values(Shell)),
});
