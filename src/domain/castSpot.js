export const CAST_REACH = 3;

export const findCastSpot = ({ column, row }, from, isWater) => {
  const step = { column: Math.sign(column - from.column), row: Math.sign(row - from.row) };
  let spot = { column, row };
  for (let tiles = 1; tiles < CAST_REACH; tiles += 1) {
    const next = { column: spot.column + step.column, row: spot.row + step.row };
    if (!isWater(next)) return spot;
    spot = next;
  }
  return spot;
};
