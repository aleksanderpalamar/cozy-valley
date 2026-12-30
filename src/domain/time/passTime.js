import { advanceClimate, timeUntilChange } from '../climate/climate.js';
import { fieldOf } from '../climate/fieldWeather.js';
import { tollOf } from '../climate/weatherToll.js';
import { advanceDrops, ageDrops } from '../drops.js';
import { advanceGathered } from '../exploration.js';
import { toSpotId } from '../gathering.js';
import { advanceAnimals } from '../husbandry.js';
import { advanceLand } from '../land.js';
import { ageFood } from '../shelfLife.js';
import { tilesUnderFeet } from '../location.js';
import { drainNeeds } from '../needs.js';
import { advancePlots } from '../plots.js';
import { PROPERTY_ID } from '../property.js';
import { regionMapOf } from '../regionMaps.js';
import { settleGround } from '../ground.js';
import { breathe } from '../sea/air.js';
import { drainStamina } from '../stamina.js';
import { advanceWilds } from '../wilds.js';
import { advanceClock, timeUntil } from './clock.js';
import { DAY_MINUTES, HOUR_MINUTES, WAKE_UP_AT } from './timeConfig.js';

const DAY_HOURS = DAY_MINUTES / HOUR_MINUTES;

const findOccupiedSpots = (location) =>
  location === null
    ? []
    : tilesUnderFeet(location).map((tile) => toSpotId(location.regionId, tile));

const settleClimate = (state) => ({
  ...state,
  climate: advanceClimate(state.climate, state.calendar, state.clock.day),
});

const hourOf = ({ day, minutes }) => day * DAY_HOURS + Math.floor(minutes / HOUR_MINUTES);

const settleEachHour = (state, previous) => {
  const hours = hourOf(state.clock) - hourOf(previous.clock);
  if (hours === 0) return state;
  const inventory = ageFood(state.inventory, hours);
  const drops = ageDrops(state.drops, hours);
  return settleGround({ ...state, inventory, drops }, regionMapOf(PROPERTY_ID));
};

const passStretch = (state, gameTime) =>
  settleClimate({
    ...state,
    clock: advanceClock(state.clock, gameTime),
    plots: advancePlots(state.plots, gameTime, fieldOf(state)),
    exploration: advanceGathered(state.exploration, gameTime),
    land: advanceLand(state.land, gameTime, findOccupiedSpots(state.location)),
    wilds: advanceWilds(state.wilds, gameTime, fieldOf(state)),
    homestead: advanceAnimals(state.homestead, gameTime),
    stamina: drainStamina(state.stamina, gameTime),
    needs: drainNeeds(state.needs, gameTime, tollOf(state)),
    sea: breathe(state, gameTime),
    drops: advanceDrops(state.drops, gameTime),
  });

export const passTime = (state, gameTime) => {
  let current = state;
  let remaining = gameTime;
  while (remaining > 0) {
    const stretch = Math.min(remaining, timeUntilChange(current.clock));
    current = settleEachHour(passStretch(current, stretch), current);
    remaining -= stretch;
  }
  return current;
};

export const arriveAt = (state, clock) => settleClimate({ ...state, clock });

export const findNextMorning = (clock) => advanceClock(clock, timeUntil(clock, WAKE_UP_AT));
