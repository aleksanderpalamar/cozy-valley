const CELL_SIZE = 64;

const cellOf = (value) => Math.floor(value / CELL_SIZE);

const listCells = ({ left, top, right, bottom }) => {
  const [firstColumn, lastColumn] = [cellOf(left), cellOf(right)];
  const [firstRow, lastRow] = [cellOf(top), cellOf(bottom)];
  const cells = [];
  for (let row = firstRow; row <= lastRow; row += 1) {
    for (let column = firstColumn; column <= lastColumn; column += 1) cells.push(`${column},${row}`);
  }
  return cells;
};

export const doOverlap = (first, second) =>
  first.left <= second.right &&
  first.right >= second.left &&
  first.top <= second.bottom &&
  first.bottom >= second.top;

export const createBoxIndex = (boxes) => {
  const cells = new Map();
  boxes.forEach((box) =>
    listCells(box).forEach((key) => {
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(box);
    }),
  );
  return {
    near(area) {
      const found = new Set(listCells(area).flatMap((key) => cells.get(key) ?? []));
      return [...found].filter((box) => doOverlap(box, area));
    },
  };
};
