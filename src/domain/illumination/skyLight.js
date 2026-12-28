import { Season } from '../time/calendar.js';
import { describeSky } from '../time/sky.js';

const SUN_REACH = 1.7;
const SEASON_LEAN = Object.freeze({
  [Season.SPRING]: 0.42,
  [Season.SUMMER]: 0.3,
  [Season.AUTUMN]: 0.46,
  [Season.WINTER]: 0.62,
});
const LOWEST = 0.04;
const FULLEST = 0.34;
const SUN_SHARE = 0.34;
const MOON_SHARE = 0.17;
const CLOUD_LOSS = 0.92;

const rise = (value, low, high) => {
  const amount = Math.min(1, Math.max(0, (value - low) / (high - low)));
  return amount * amount * (3 - 2 * amount);
};

const castFrom = (body, share, { cover, season }) => ({
  lean: {
    x: -Math.cos(body.progress * Math.PI) * SUN_REACH,
    y: SEASON_LEAN[season] * (1.35 - 0.35 * body.height),
  },
  strength: share * rise(body.height, LOWEST, FULLEST) * (1 - cover * CLOUD_LOSS),
});

export const NO_SKY_LIGHT = Object.freeze({ lean: Object.freeze({ x: 0, y: 0 }), strength: 0 });

export const readSkyLight = (clock, { cover, season }) => {
  const { sun, moon } = describeSky(clock);
  if (sun !== null) return castFrom(sun, SUN_SHARE, { cover, season });
  return moon === null ? NO_SKY_LIGHT : castFrom(moon, MOON_SHARE, { cover, season });
};
