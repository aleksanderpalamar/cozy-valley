import { Direction } from './direction.js';

export const CAST_REACH = 3;

const STEPS = Object.freeze({
  [Direction.DOWN]: Object.freeze([0, 1]),
  [Direction.UP]: Object.freeze([0, -1]),
  [Direction.RIGHT]: Object.freeze([1, 0]),
  [Direction.LEFT]: Object.freeze([-1, 0]),
});

export const findWaterside = ({ column, row }, facing, isWater) => {
  const directions = [facing, ...Object.keys(STEPS).filter((direction) => direction !== facing)];
  for (let reach = 1; reach <= CAST_REACH; reach += 1) {
    const found = directions
      .map((direction) => {
        const [across, down] = STEPS[direction];
        return { direction, tile: { column: column + across * reach, row: row + down * reach } };
      })
      .find(({ tile }) => isWater(tile));
    if (found) return found;
  }
  return null;
};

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
