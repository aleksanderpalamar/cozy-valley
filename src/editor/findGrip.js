const listGrips = ({ width, depth }) =>
  Array.from({ length: width * depth }, (_, index) => ({
    column: index % width,
    row: 0 - Math.floor(index / width),
  }));

const distance = (first, second) =>
  Math.abs(first.column - second.column) + Math.abs(first.row - second.row);

export const findGrip = (size, grip, fits) => {
  const grips = listGrips(size).sort((first, second) => distance(first, grip) - distance(second, grip));
  return grips.find(fits) ?? grips[0];
};
