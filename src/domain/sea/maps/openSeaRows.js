import { BEACH_ROWS } from '../../beachRows.js';

export const COAST = Object.freeze({ beachColumn: 42, row: 16 });

const COLUMNS = 178;
const ROWS = 98;
const SEA = '=';
const EDGE = '-';
const BUOY = '%';
const STACK = '*';
const START = '@';
const BUOY_GAP = 9;
const BUOY_INSET = 3;
const START_AT = Object.freeze([20, 50]);

const STACKS = Object.freeze([
  [44, 30], [46, 31], [43, 58], [58, 38], [61, 66], [63, 67], [77, 50], [79, 49], [90, 41], [92, 58],
  [101, 27], [103, 28], [60, 14], [72, 6], [74, 7], [112, 12], [118, 41], [133, 37], [135, 38], [158, 55],
  [140, 14], [142, 15], [163, 30], [116, 74], [134, 82], [158, 84], [160, 83], [96, 80], [98, 81], [74, 84],
]);

const readCoast = (row) => {
  const line = Math.min(Math.max(row - COAST.row, 0), BEACH_ROWS.length - 1);
  return [...BEACH_ROWS[line].slice(COAST.beachColumn)];
};

const isBuoy = (column, row) => {
  const isAlongTop = row === BUOY_INSET || row === ROWS - 1 - BUOY_INSET;
  if (isAlongTop) return column % BUOY_GAP === 0 && column < COLUMNS - BUOY_INSET;
  return column === COLUMNS - 1 - BUOY_INSET && row % BUOY_GAP === 0;
};

const isEdge = (column, row) =>
  row < BUOY_INSET || row >= ROWS - BUOY_INSET || column >= COLUMNS - BUOY_INSET || column === 0;

const paintSea = (column, row) => {
  if (isEdge(column, row)) return EDGE;
  return isBuoy(column, row) ? BUOY : SEA;
};

const drawRow = (row) => {
  const coast = readCoast(row);
  return Array.from({ length: COLUMNS }, (_, column) => {
    const ashore = coast[column] ?? SEA;
    return ashore === SEA ? paintSea(column, row) : ashore;
  });
};

const place = (rows, [column, row], symbol) => {
  rows[row][column] = symbol;
};

const drawSea = () => {
  const rows = Array.from({ length: ROWS }, (_, row) => drawRow(row));
  STACKS.forEach((spot) => place(rows, spot, STACK));
  place(rows, START_AT, START);
  return rows.map((symbols) => symbols.join(''));
};

export const OPEN_SEA_ROWS = Object.freeze(drawSea());
