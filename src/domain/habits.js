import { placesIn } from './agendaBlocks.js';
import { CEMETERY_VISITS } from './cemetery/visits.js';
import { isMet } from './conditions.js';
import { Direction } from './direction.js';
import { currentFestival } from './festival/festivalClock.js';
import { FESTIVAL_GATHERINGS } from './festival/gatherings.js';
import { FOREST_VISITS } from './forest/visits.js';
import { habit } from './habit.js';
import { FactId } from './lore/factIds.js';
import { ChoiceId } from './lore/storyIds.js';
import { NpcId } from './npcs.js';
import { QuestId } from './questIds.js';
import { RegionId } from './regionIds.js';
import { WEATHER_HABITS } from './weatherHabits.js';

const { UP, LEFT, RIGHT } = Direction;
const cantina = placesIn(RegionId.CANTINA);
const road = placesIn(RegionId.ROAD);
const beach = placesIn(RegionId.BEACH);
const lanternRoom = placesIn(RegionId.LANTERN_ROOM);
const LUNCH_BLOCK = 1;
const SUNSET_BLOCK = 3;
const EVENING_BLOCK = 5;

const someEvenings = Object.freeze({
  facts: [FactId.GENTLE_LIGHT],
  dayCycle: Object.freeze({ every: 3, on: 1 }),
});
const afterInvitation = Object.freeze({ completed: [QuestId.TABLE] });

export const HABITS = Object.freeze([
  ...WEATHER_HABITS,
  habit(
    NpcId.CORA,
    SUNSET_BLOCK,
    someEvenings,
    beach(42, 22, 14, UP),
    lanternRoom(14, 11, 40, UP),
    lanternRoom(21, 14, 24, RIGHT),
  ),
  ...CEMETERY_VISITS,
  ...FOREST_VISITS,
  habit(NpcId.CORA, LUNCH_BLOCK, afterInvitation, cantina(17, 13, 24, LEFT)),
  habit(NpcId.PINGO, LUNCH_BLOCK, afterInvitation, cantina(20, 13, 24, LEFT)),
  habit(
    NpcId.TICO,
    EVENING_BLOCK,
    { chose: { [ChoiceId.FIRST_STEP]: 'go' } },
    road(44, 9, 16, UP),
    road(42, 9, 10, RIGHT),
  ),
]);

const listCandidates = (state) =>
  currentFestival(state) === null ? HABITS : [...FESTIVAL_GATHERINGS, ...HABITS];

export const findHabits = (state) =>
  listCandidates(state).filter(({ when }) => isMet(state, when));
