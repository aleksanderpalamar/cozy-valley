import { placesIn } from '../agendaBlocks.js';
import { Weather } from '../climate/weatherConfig.js';
import { Direction } from '../direction.js';
import { habit } from '../habit.js';
import { NpcId } from '../npcs.js';
import { RegionId } from '../regionIds.js';

const { UP, LEFT, RIGHT } = Direction;
const forest = placesIn(RegionId.FOREST);
const DRY = Object.freeze([Weather.SUNNY, Weather.PARTLY_CLOUDY, Weather.CLOUDY, Weather.FOG]);
const onceEvery = (every, on) => Object.freeze({ dayCycle: Object.freeze({ every, on }), weathers: DRY });

export const FOREST_VISITS = Object.freeze([
  habit(NpcId.NILO, 2, onceEvery(6, 3), forest(12, 24, 16, RIGHT), forest(14, 28, 14, UP), forest(11, 30, 10, LEFT)),
  habit(NpcId.JASMIM, 4, onceEvery(6, 4), forest(16, 30, 20, UP), forest(15, 26, 16, LEFT)),
  habit(NpcId.BREU, 3, onceEvery(8, 2), forest(29, 11, 24, UP), forest(30, 11, 14, UP)),
]);
