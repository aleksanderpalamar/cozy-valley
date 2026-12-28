import { venueOf } from '../festival/festivalVenue.js';
import { openFestival } from '../festival/festivalClock.js';
import { NatureCall } from './soundCues.js';

const GATHERING = Object.freeze([
  Object.freeze({ call: NatureCall.BUNTING, every: 6 }),
  Object.freeze({ call: NatureCall.CROCKERY, every: 11 }),
  Object.freeze({ call: NatureCall.SOFT_CLAPS, every: 21 }),
  Object.freeze({ call: NatureCall.CHAIR, every: 17 }),
]);

export const listFestivalCalls = (state) => {
  const current = openFestival(state);
  if (current === null) return [];
  return venueOf(state, current).regionId === state.location.regionId ? GATHERING : [];
};
