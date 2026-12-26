import { Direction } from '../direction.js';
import { FEET_CENTER_OFFSET_Y } from '../location.js';
import { TILE_SIZE } from '../terrain.js';

const ELBOW_ROOM = 20;
const ROW_BELOW = 1 - FEET_CENTER_OFFSET_Y / TILE_SIZE;

const seat = (column, row, facing) =>
  Object.freeze({
    column,
    row,
    facing,
    plate: Object.freeze({ column: column + (facing === Direction.RIGHT ? 1 : -1), row }),
    stand: Object.freeze({ column, row: row + ROW_BELOW, facing: Direction.DOWN }),
  });

export const SEATS = Object.freeze([
  seat(11, 14, Direction.RIGHT),
  seat(14, 14, Direction.LEFT),
  seat(11, 16, Direction.RIGHT),
  seat(14, 16, Direction.LEFT),
  seat(20, 14, Direction.RIGHT),
  seat(23, 14, Direction.LEFT),
  seat(20, 16, Direction.RIGHT),
  seat(23, 16, Direction.LEFT),
]);

const distanceTo = ({ column, row }, { x, y }) =>
  Math.hypot((column + 0.5) * TILE_SIZE - x, (row + 0.5) * TILE_SIZE - y);

export const chooseSeat = (position, villagers) => {
  const byDistance = [...SEATS].sort(
    (first, second) => distanceTo(first, position) - distanceTo(second, position),
  );
  const isFree = (place) =>
    villagers.every((villager) => distanceTo(place, villager) > ELBOW_ROOM);
  return byDistance.find(isFree) ?? byDistance[0];
};
