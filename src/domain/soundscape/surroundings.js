import { airIn, readAir } from '../climate/atmosphere.js';
import { isOpenAir } from '../climate/shelter.js';
import { REGIONS } from '../regions.js';
import { Season, seasonOf } from '../time/calendar.js';

const Muffling = Object.freeze({ OUTDOORS: 1, INDOORS: 0.35, UNDERGROUND: 0.12 });
const RAIN_WIND = 0.35;
const SNOW_WIND = 0.45;
const FOG_WIND = 0.12;
const CALM_PULSE = 0.4;
const STORM = Object.freeze({ from: 0.75, boost: 0.2 });
const SILENCE = Object.freeze({ rain: 0, wind: 0, pulse: 1 });

const mufflingAt = (regionId) => {
  if (isOpenAir(regionId)) return Muffling.OUTDOORS;
  return REGIONS[regionId].isDark ? Muffling.UNDERGROUND : Muffling.INDOORS;
};

const isStorm = ({ rain }, season) => season === Season.SUMMER && rain >= STORM.from;

const pulseUnder = (air, season) => {
  if (isStorm(air, season)) return 1 + STORM.boost * air.rain;
  return 1 - CALM_PULSE * Math.max(air.rain, air.snow, air.fog);
};

export const hearSurroundings = (state) => {
  if (state.location === null) return SILENCE;
  const { regionId } = state.location;
  const sky = readAir(state.climate, state.clock);
  const { rain, snow, fog } = isOpenAir(regionId) ? airIn(regionId, state) : sky;
  const muffling = mufflingAt(regionId);
  const wind = Math.min(1, rain * RAIN_WIND + snow * SNOW_WIND + fog * FOG_WIND);
  return {
    rain: rain * muffling,
    wind: wind * muffling,
    pulse: pulseUnder({ rain, snow, fog }, seasonOf(state)),
  };
};
