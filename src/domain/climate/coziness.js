import { Season } from '../time/calendar.js';

const WINTER_WARMTH = 0.75;
const WET_WARMTH = 0.6;

export const cozinessOf = ({ rain, snow }, season) =>
  Math.max(season === Season.WINTER ? WINTER_WARMTH : 0, Math.min(1, rain + snow) * WET_WARMTH);
