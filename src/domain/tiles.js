export const tileKey = ({ column, row }) => `${column},${row}`;

export const isSameTile = (first, second) =>
  first.column === second.column && first.row === second.row;

export const includesTile = (tiles, wanted) => tiles.some((tile) => isSameTile(tile, wanted));

export const isWithin = ({ left, top, right, bottom }, { column, row }) =>
  column >= left && column <= right && row >= top && row <= bottom;
