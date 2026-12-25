import { Season } from '../time/calendar.js';

const OVERCAST = Object.freeze([210, 217, 229]);
const SEASON_LIGHT = Object.freeze({
  [Season.SPRING]: Object.freeze([255, 255, 255]),
  [Season.SUMMER]: Object.freeze([255, 253, 240]),
  [Season.AUTUMN]: Object.freeze([255, 247, 232]),
  [Season.WINTER]: Object.freeze([240, 246, 255]),
});
const FULL = 255;

export const shadeTint = (tint, { cover, season }) =>
  tint.map((channel, index) => {
    const clouds = 1 - (1 - OVERCAST[index] / FULL) * cover;
    return Math.round((channel * clouds * SEASON_LIGHT[season][index]) / FULL);
  });
