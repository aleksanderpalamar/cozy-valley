const RUN_LENGTH = 5;
const BLOCK_PENALTY = 3;
const FINDER_PENALTY = 40;
const BALANCE_PENALTY = 10;
const FINDER_LIKE = /(?=10111010000|00001011101)/g;

const runPenalty = (line) =>
  (line.match(/0{5,}|1{5,}/g) ?? []).reduce((total, run) => total + run.length - RUN_LENGTH + 3, 0);

const linePenalty = (line) =>
  runPenalty(line) + (line.match(FINDER_LIKE) ?? []).length * FINDER_PENALTY;

const isBlock = (rows, x, y) =>
  rows[y][x] === rows[y][x + 1] && rows[y][x] === rows[y + 1][x] && rows[y][x] === rows[y + 1][x + 1];

const countBlocks = (rows) => {
  let total = 0;
  for (let y = 0; y < rows.length - 1; y += 1) {
    for (let x = 0; x < rows.length - 1; x += 1) total += Number(isBlock(rows, x, y));
  }
  return total;
};

const balancePenalty = (rows) => {
  const dark = rows.flat().filter(Boolean).length;
  const share = (dark * 100) / rows.length ** 2;
  return Math.floor(Math.abs(share - 50) / 5) * BALANCE_PENALTY;
};

const toLine = (cells) => cells.map(Number).join('');

export const penaltyOf = (rows) => {
  const columns = rows.map((_, x) => rows.map((row) => row[x]));
  const lines = [...rows, ...columns].map(toLine);
  return (
    lines.reduce((total, line) => total + linePenalty(line), 0) +
    countBlocks(rows) * BLOCK_PENALTY +
    balancePenalty(rows)
  );
};
