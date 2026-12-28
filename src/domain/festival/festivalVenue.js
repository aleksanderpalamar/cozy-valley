import { BLOCK_MINUTES, TRANSITION_MINUTES, Weather } from '../climate/weatherConfig.js';
import { RegionId } from '../regionIds.js';
import { FestivalPhase } from './festivalIds.js';
import { FESTIVALS } from './festivals.js';

const HALF_TRANSITION = TRANSITION_MINUTES / 2;

export const SHELTER_ID = RegionId.CANTINA;

const blockIndexAt = (minutes) => Math.floor((minutes + HALF_TRANSITION) / BLOCK_MINUTES);

const planFor = ({ today, tomorrow }, daysLeft) => (daysLeft === 0 ? today : tomorrow);

export const isSheltered = ({ climate }, { festivalId, phase, daysLeft }) => {
  if (phase === FestivalPhase.NEAR && daysLeft > 1) return false;
  if (daysLeft < 0) return false;
  const { opensAt, closesAt } = FESTIVALS[festivalId];
  return planFor(climate, daysLeft)
    .blocks.slice(blockIndexAt(opensAt), blockIndexAt(closesAt - 1) + 1)
    .some(({ weather }) => weather === Weather.RAIN);
};

export const venueOf = (state, current) => {
  const sheltered = isSheltered(state, current);
  return {
    regionId: sheltered ? SHELTER_ID : FESTIVALS[current.festivalId].regionId,
    isSheltered: sheltered,
  };
};
