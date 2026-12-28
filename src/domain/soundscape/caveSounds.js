import { RegionId } from '../regionIds.js';
import { NatureCall } from './soundCues.js';

const { DRIP, DEEP_DRIP, STONE_ECHO, PASSAGE_WIND } = NatureCall;
const NO_CALLS = Object.freeze([]);

const calls = (rhythms) =>
  Object.freeze(Object.entries(rhythms).map(([call, every]) => Object.freeze({ call, every })));

const CAVE_CALLS = Object.freeze({
  [RegionId.CAVE]: calls({ [DRIP]: 2.8 }),
  [RegionId.CAVE_GALLERIES]: calls({ [DRIP]: 4.5, [PASSAGE_WIND]: 11, [STONE_ECHO]: 19 }),
  [RegionId.CAVE_CRYSTALS]: calls({ [DRIP]: 5.5, [DEEP_DRIP]: 13 }),
  [RegionId.CAVE_DEPTHS]: calls({ [DRIP]: 1.9, [DEEP_DRIP]: 6, [PASSAGE_WIND]: 21 }),
  [RegionId.CAVE_ANCIENT]: calls({ [DRIP]: 7, [STONE_ECHO]: 15, [DEEP_DRIP]: 17, [PASSAGE_WIND]: 24 }),
});

export const CAVE_ECHOES = Object.freeze({
  [RegionId.CAVE]: 0.5,
  [RegionId.CAVE_GALLERIES]: 0.55,
  [RegionId.CAVE_CRYSTALS]: 0.62,
  [RegionId.CAVE_DEPTHS]: 0.58,
  [RegionId.CAVE_ANCIENT]: 0.66,
});

export const listCaveCalls = (regionId) => CAVE_CALLS[regionId] ?? NO_CALLS;
