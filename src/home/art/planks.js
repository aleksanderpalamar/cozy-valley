const PLANK_WIDTH = 8;

const inkOf = (column, row, height) => {
  if (row === 0 || row === height - 1) return 'd';
  return column % PLANK_WIDTH === PLANK_WIDTH - 1 ? 'd' : 'b';
};

export const planks = (width, height) =>
  Array.from({ length: height }, (_, row) =>
    Array.from({ length: width }, (_, column) => inkOf(column, row, height)).join(''),
  );
