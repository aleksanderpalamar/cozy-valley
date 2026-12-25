import { advanceGathered } from '../exploration.js';
import { toSpotId } from '../gathering.js';
import { advanceAnimals } from '../husbandry.js';
import { advanceLand } from '../land.js';
import { tilesUnderFeet } from '../location.js';
import { drainNeeds } from '../needs.js';
import { advancePlots } from '../plots.js';
import { drainStamina } from '../stamina.js';
import { advanceClock, timeUntil } from './clock.js';
import { WAKE_UP_AT } from './timeConfig.js';

const findOccupiedSpots = (location) =>
  location === null
    ? []
    : tilesUnderFeet(location).map((tile) => toSpotId(location.regionId, tile));

export const passTime = (state, gameTime) => ({
  ...state,
  clock: advanceClock(state.clock, gameTime),
  plots: advancePlots(state.plots, gameTime),
  exploration: advanceGathered(state.exploration, gameTime),
  land: advanceLand(state.land, gameTime, findOccupiedSpots(state.location)),
  homestead: advanceAnimals(state.homestead, gameTime),
  stamina: drainStamina(state.stamina, gameTime),
  needs: drainNeeds(state.needs, gameTime),
});

export const findNextMorning = (clock) => advanceClock(clock, timeUntil(clock, WAKE_UP_AT));
