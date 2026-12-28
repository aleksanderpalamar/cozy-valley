import { placesIn } from '../agendaBlocks.js';
import { Weather } from '../climate/weatherConfig.js';
import { Direction } from '../direction.js';
import { habit } from '../habit.js';
import { CaseId } from '../inquiry/inquiryIds.js';
import { NpcId } from '../npcs.js';
import { RegionId } from '../regionIds.js';

const { UP, DOWN, LEFT, RIGHT } = Direction;
const hill = placesIn(RegionId.CEMETERY);
const DRY = Object.freeze([Weather.SUNNY, Weather.PARTLY_CLOUDY, Weather.CLOUDY, Weather.FOG]);

const onceEvery = (every, on) => Object.freeze({ dayCycle: Object.freeze({ every, on }), weathers: DRY });

const afterTheBench = Object.freeze({ ...onceEvery(4, 2), ended: Object.freeze({ [CaseId.BANKS]: 'together' }) });

export const CEMETERY_VISITS = Object.freeze([
  habit(NpcId.JASMIM, 4, onceEvery(3, 2), hill(14, 30, 16, UP), hill(17, 28, 9, LEFT), hill(11, 28, 9, RIGHT)),
  habit(NpcId.AMORA, 1, onceEvery(5, 3), hill(15, 23, 20, UP), hill(18, 23, 12, UP)),
  habit(NpcId.CORA, 1, onceEvery(7, 4), hill(37, 17, 26, UP), hill(33, 17, 14, UP)),
  habit(NpcId.CELINA, 1, onceEvery(4, 0), hill(34, 29, 12, UP), hill(22, 11, 18, UP)),
  habit(NpcId.NILO, 2, onceEvery(6, 5), hill(9, 9, 16, LEFT), hill(8, 10, 12, UP), hill(10, 23, 10, UP)),
  habit(NpcId.BREU, 3, onceEvery(8, 6), hill(20, 17, 14, DOWN), hill(24, 10, 12, RIGHT)),
  habit(NpcId.BENTO, 2, afterTheBench, hill(31, 23, 28, RIGHT)),
  habit(NpcId.CORA, 3, afterTheBench, hill(33, 23, 28, LEFT)),
]);
