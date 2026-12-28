import { isMet } from '../conditions.js';
import { FESTIVAL_LINES } from '../lore/festivals/festivalLines.js';
import { HOUR_MINUTES } from '../time/timeConfig.js';
import { openFestival } from './festivalClock.js';

export const listFestiveLines = (state, npcId) =>
  FESTIVAL_LINES[npcId].filter(({ when }) => isMet(state, when));

export const isFestive = (state, npcId) =>
  openFestival(state) !== null && listFestiveLines(state, npcId).length > 0;

export const findFestiveLine = (state, npcId, skipped = 0) => {
  if (!isFestive(state, npcId)) return null;
  const lines = listFestiveLines(state, npcId);
  return lines[(Math.floor(state.clock.minutes / HOUR_MINUTES) + skipped) % lines.length].text;
};
