import { placesIn } from '../agendaBlocks.js';
import { Direction } from '../direction.js';
import { habit } from '../habit.js';
import { NpcId } from '../npcs.js';
import { RegionId } from '../regionIds.js';
import { DayPeriod } from '../time/dayPeriod.js';
import { FestivalId, FestivalPhase } from './festivalIds.js';

const { UP, DOWN, LEFT, RIGHT } = Direction;
const { PREPARING, OPEN } = FestivalPhase;
const { BENTO, AMORA, TICO, CELINA, JASMIM, NILO, CORA, PINGO, BREU } = NpcId;
const plaza = placesIn(RegionId.VILLAGE);
const shore = placesIn(RegionId.BEACH);
const hall = placesIn(RegionId.CANTINA);
const EVENING = Object.freeze({ periods: Object.freeze([DayPeriod.DUSK, DayPeriod.NIGHT]) });

const HALL_SPOTS = Object.freeze({
  [BENTO]: Object.freeze([hall(24, 15, 22, LEFT)]),
  [AMORA]: Object.freeze([hall(20, 12, 26, RIGHT)]),
  [TICO]: Object.freeze([hall(14, 17, 16, DOWN), hall(18, 17, 10, LEFT)]),
  [CELINA]: Object.freeze([hall(18, 14, 22, LEFT)]),
  [JASMIM]: Object.freeze([hall(23, 13, 20, UP), hall(19, 13, 9, RIGHT)]),
  [NILO]: Object.freeze([hall(16, 14, 24, RIGHT)]),
  [CORA]: Object.freeze([hall(17, 12, 24, DOWN)]),
  [PINGO]: Object.freeze([hall(20, 17, 12, LEFT), hall(23, 17, 9, UP)]),
});

const meetingAt = (festivalId, phases, sheltered) =>
  Object.freeze({ festival: Object.freeze({ id: festivalId, phases }), sheltered });

const createGuests = (festivalId) => {
  const come = (phases, more) => (npcId, blocks, ...stops) => [
    ...blocks.map((blockIndex) =>
      habit(npcId, blockIndex, { ...meetingAt(festivalId, phases, false), ...more }, ...stops),
    ),
    ...blocks.map((blockIndex) =>
      habit(npcId, blockIndex, meetingAt(festivalId, phases, true), ...(HALL_SPOTS[npcId] ?? stops)),
    ),
  ];
  return { host: come([PREPARING, OPEN]), guest: come([OPEN]), later: come([OPEN], EVENING) };
};

const flowers = createGuests(FestivalId.FIRST_FLOWERS);
const sun = createGuests(FestivalId.SUN_ARRIVAL);
const harvest = createGuests(FestivalId.HARVEST);
const lights = createGuests(FestivalId.LIGHTS);

export const FESTIVAL_GATHERINGS = Object.freeze([
  ...flowers.host(JASMIM, [1, 2, 3, 4], plaza(38, 25, 20, RIGHT), plaza(38, 27, 9, UP)),
  ...flowers.guest(BENTO, [1], plaza(30, 27, 18, UP), plaza(34, 27, 14, LEFT)),
  ...flowers.guest(AMORA, [1, 2], plaza(24, 30, 26, LEFT)),
  ...flowers.guest(TICO, [2, 3, 4], plaza(41, 29, 18, LEFT), plaza(41, 31, 8, UP)),
  ...flowers.guest(CELINA, [1], plaza(38, 29, 24, RIGHT)),
  ...flowers.guest(NILO, [1], plaza(41, 27, 20, UP), plaza(37, 27, 12, DOWN)),
  ...flowers.guest(PINGO, [2, 3], plaza(24, 32, 14, UP), plaza(28, 32, 7, RIGHT)),

  ...sun.host(CORA, [2, 3], shore(34, 27, 20, RIGHT), shore(34, 29, 12, RIGHT)),
  ...sun.host(PINGO, [2, 3, 4], shore(35, 28, 10, UP), shore(38, 28, 10, LEFT)),
  ...sun.guest(BENTO, [1, 2], shore(41, 28, 24, UP)),
  ...sun.guest(AMORA, [1, 2], shore(42, 26, 26, LEFT)),
  ...sun.guest(TICO, [3, 4, 5], shore(38, 34, 20, DOWN), shore(41, 34, 10, LEFT)),
  ...sun.guest(CELINA, [3], shore(39, 34, 26, DOWN)),
  ...sun.guest(JASMIM, [4, 5], shore(36, 34, 26, DOWN)),
  ...sun.guest(NILO, [2, 3], shore(36, 28, 24, UP)),

  ...harvest.host(BENTO, [1], plaza(38, 25, 18, RIGHT), plaza(38, 27, 10, UP)),
  ...harvest.guest(AMORA, [0, 1, 2], plaza(42, 29, 26, LEFT)),
  ...harvest.guest(TICO, [2, 3, 4], plaza(41, 26, 12, UP), plaza(43, 26, 10, LEFT)),
  ...harvest.guest(CELINA, [2], plaza(34, 27, 22, LEFT)),
  ...harvest.guest(JASMIM, [2, 3, 4], plaza(24, 32, 16, UP), plaza(27, 32, 9, UP)),
  ...harvest.guest(NILO, [1, 2], plaza(30, 27, 24, RIGHT)),
  ...harvest.guest(CORA, [1, 2], plaza(38, 29, 26, RIGHT)),
  ...harvest.guest(PINGO, [2, 3], plaza(22, 31, 8, RIGHT), plaza(25, 31, 8, LEFT)),

  ...lights.host(JASMIM, [3], plaza(38, 25, 20, RIGHT), plaza(38, 27, 9, UP)),
  ...lights.guest(JASMIM, [4, 5], plaza(25, 30, 26, LEFT)),
  ...lights.guest(BENTO, [1, 2, 3], plaza(21, 30, 26, RIGHT)),
  ...lights.guest(TICO, [3, 4, 5], plaza(24, 31, 26, UP)),
  ...lights.guest(PINGO, [3, 4], plaza(22, 31, 26, UP)),
  ...lights.guest(CORA, [3], plaza(24, 29, 26, DOWN)),
  ...lights.guest(NILO, [2, 3], plaza(22, 29, 26, DOWN)),
  ...lights.guest(BREU, [1, 2], plaza(42, 27, 26, LEFT)),
  ...lights.guest(CELINA, [2, 3], plaza(38, 28, 26, RIGHT)),
  ...lights.later(AMORA, [2], plaza(38, 29, 26, RIGHT)),
  ...lights.guest(AMORA, [1, 2], hall(20, 12, 26, RIGHT)),
]);
