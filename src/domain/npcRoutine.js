import { Direction } from './direction.js';
import { Activity } from './movement.js';
import { TILE_SIZE } from './terrain.js';

export const NPC_SPEED = 32;

const ATTENTION_DISTANCE = 32;
const ROUTE_TOLERANCE = 1;
const PASSAGE_DISTANCE = 48;

const centerOf = ({ column, row }) => ({
  x: (column + 0.5) * TILE_SIZE,
  y: (row + 0.5) * TILE_SIZE,
});

export const tileAt = ({ x, y }) => ({
  column: Math.floor(x / TILE_SIZE),
  row: Math.floor(y / TILE_SIZE),
});

const resolveFacing = (from, to) => {
  const x = to.x - from.x;
  const y = to.y - from.y;
  if (Math.abs(x) > Math.abs(y)) return x < 0 ? Direction.LEFT : Direction.RIGHT;
  return y < 0 ? Direction.UP : Direction.DOWN;
};

const isNoticing = (routine, visitor) =>
  visitor !== null &&
  Math.hypot(visitor.x - routine.x, visitor.y - routine.y) <= ATTENTION_DISTANCE;

const isCrossing = (from, to) => from.regionId !== to.regionId;

const isPassage = (stop, index, route) =>
  isCrossing(stop, route[(index + 1) % route.length]) || isCrossing(route.at(index - 1), stop);

const isBesidePassage = (routine, route) =>
  route.some((stop, index) => {
    if (isCrossing(stop, route[routine.stopIndex]) || !isPassage(stop, index, route)) return false;
    const { x, y } = centerOf(stop);
    return Math.hypot(x - routine.x, y - routine.y) <= PASSAGE_DISTANCE;
  });

const stand = (routine, changes) => ({ ...routine, ...changes, activity: Activity.IDLE });

const arrive = (routine, { x, y }, route, stopIndex) => {
  const { pauseMs, facing } = route[stopIndex];
  const arrived = { ...routine, x, y, stopIndex, restMs: pauseMs };
  return pauseMs > 0 ? stand(arrived, { facing: facing ?? routine.facing }) : arrived;
};

const walk = (routine, route, elapsedMs, isSolid) => {
  const stopIndex = (routine.stopIndex + 1) % route.length;
  const goal = centerOf(route[stopIndex]);
  if (isCrossing(route[routine.stopIndex], route[stopIndex])) {
    return arrive(routine, goal, route, stopIndex);
  }
  const distance = Math.hypot(goal.x - routine.x, goal.y - routine.y);
  const step = (NPC_SPEED * elapsedMs) / 1000;
  const facing = resolveFacing(routine, goal);
  const walking = { ...routine, facing, activity: Activity.WALKING };
  if (step >= distance) return arrive(walking, goal, route, stopIndex);

  const next = {
    x: routine.x + ((goal.x - routine.x) * step) / distance,
    y: routine.y + ((goal.y - routine.y) * step) / distance,
  };
  return isSolid(tileAt(next)) ? stand(routine, { facing }) : { ...walking, ...next };
};

export const isDelivering = ({ stopIndex, restMs }, route) =>
  Boolean(route[stopIndex].isDelivery) && restMs > 0;

export const createRoutine = (route) => ({
  ...centerOf(route[0]),
  stopIndex: 0,
  restMs: route[0].pauseMs,
  facing: route[0].facing ?? Direction.DOWN,
  activity: Activity.IDLE,
});

export const advanceRoutine = (
  routine,
  route,
  elapsedMs,
  { isSolid, visitor, isEngaged = false },
) => {
  if (isEngaged || (isNoticing(routine, visitor) && !isBesidePassage(routine, route))) {
    return stand(routine, { facing: resolveFacing(routine, visitor) });
  }
  if (routine.restMs > 0) {
    return stand(routine, { restMs: Math.max(0, routine.restMs - elapsedMs) });
  }
  return walk(routine, route, elapsedMs, isSolid);
};

const isBetween = (value, first, second) =>
  value >= Math.min(first, second) - ROUTE_TOLERANCE &&
  value <= Math.max(first, second) + ROUTE_TOLERANCE;

export const isOnRoute = ({ x, y, stopIndex }, route) => {
  if (!(stopIndex in route)) return false;
  const stop = route[stopIndex];
  const next = route[(stopIndex + 1) % route.length];
  const from = centerOf(stop);
  const to = isCrossing(stop, next) ? from : centerOf(next);
  return isBetween(x, from.x, to.x) && isBetween(y, from.y, to.y);
};
