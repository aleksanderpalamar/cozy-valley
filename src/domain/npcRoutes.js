import { Direction } from './direction.js';
import { NpcId } from './npcs.js';

const stop = (column, row, pauseMs = 0, facing = null) =>
  Object.freeze({ column, row, pauseMs, facing });

export const NPC_ROUTES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    stop(25, 22, 7000, Direction.DOWN),
    stop(22, 22),
    stop(22, 21),
    stop(20, 21, 900, Direction.LEFT),
    stop(20, 16, 3500, Direction.UP),
    stop(20, 21),
    stop(22, 21),
    stop(22, 22, 1200, Direction.DOWN),
  ]),
  [NpcId.AMORA]: Object.freeze([
    stop(38, 21, 5000, Direction.DOWN),
    stop(38, 27, 2500, Direction.RIGHT),
    stop(35, 27),
    stop(35, 24, 4000, Direction.LEFT),
    stop(35, 21, 1500, Direction.UP),
  ]),
  [NpcId.TICO]: Object.freeze([
    stop(28, 27, 2200, Direction.UP),
    stop(33, 27, 800, Direction.DOWN),
    stop(33, 35, 3000, Direction.DOWN),
    stop(33, 31, 1200, Direction.RIGHT),
    stop(33, 27),
  ]),
});
