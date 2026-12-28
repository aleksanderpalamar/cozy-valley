import { placesIn } from './agendaBlocks.js';
import { CEMETERY_VISITS } from './cemetery/visits.js';
import { isMet } from './conditions.js';
import { Direction } from './direction.js';
import { currentFestival } from './festival/festivalClock.js';
import { FESTIVAL_GATHERINGS } from './festival/gatherings.js';
import { habit } from './habit.js';
import { ChoiceId } from './lore/storyIds.js';
import { NpcId } from './npcs.js';
import { QuestId } from './questIds.js';
import { RegionId } from './regionIds.js';
import { WEATHER_HABITS } from './weatherHabits.js';

const { UP, LEFT, RIGHT } = Direction;
const cantina = placesIn(RegionId.CANTINA);
const road = placesIn(RegionId.ROAD);
const LUNCH_BLOCK = 1;
const EVENING_BLOCK = 5;

const afterInvitation = Object.freeze({ completed: [QuestId.TABLE] });

export const HABITS = Object.freeze([
  ...WEATHER_HABITS,
  ...CEMETERY_VISITS,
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
