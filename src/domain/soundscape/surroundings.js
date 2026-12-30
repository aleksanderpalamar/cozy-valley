import { airIn, readAir } from '../climate/atmosphere.js';
import { isOpenAir } from '../climate/shelter.js';
import { REGIONS } from '../regions.js';
import { Season, seasonOf } from '../time/calendar.js';

export const Shelter = Object.freeze({
  OPEN: 'open',
  INDOORS: 'indoors',
  UNDERGROUND: 'underground',
  UNDERWATER: 'underwater',
});

const RAIN_WIND = 0.4;
const SNOW_WIND = 0.35;
const CALM_PULSE = 0.4;
const STORM = Object.freeze({ from: 0.75, boost: 0.2 });

export const shelterOf = (regionId) => {
  if (isOpenAir(regionId)) return Shelter.OPEN;
  const { interior = null, depth = null } = REGIONS[regionId] ?? {};
  if (depth !== null) return Shelter.UNDERWATER;
  return REGIONS[interior?.outsideId ?? regionId]?.isDark ? Shelter.UNDERGROUND : Shelter.INDOORS;
};

const pulseUnder = ({ rain, snow, fog }, isStorm) =>
  isStorm ? 1 + STORM.boost * rain : 1 - CALM_PULSE * Math.max(rain, snow, fog);

export const feelWeather = (state) => {
  const { regionId } = state.location;
  const { rain, snow, fog } = isOpenAir(regionId)
    ? airIn(regionId, state)
    : readAir(state.climate, state.clock);
  const isStorm = seasonOf(state) === Season.SUMMER && rain >= STORM.from;
  return {
    rain,
    snow,
    fog,
    isStorm,
    gale: Math.min(1, rain * RAIN_WIND + snow * SNOW_WIND),
    pulse: pulseUnder({ rain, snow, fog }, isStorm),
  };
};
