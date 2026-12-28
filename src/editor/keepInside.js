const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export const keepInside = ({ left, right, top, bottom }, { column, row }) => ({
  column: clamp(column, left, right),
  row: clamp(row, top, bottom),
});
