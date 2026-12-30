import { RegionId } from '../regionIds.js';
import { NatureCall } from './soundCues.js';

const { BUBBLES, REEF_CRACKLE, FAR_SONG, HULL_LAP, DEEP_GROAN } = NatureCall;
const { OPEN_SEA, SEA_SHALLOWS, SEA_REEF, SEA_WRECK, SEA_BLUE, SEA_DEEP } = RegionId;
const NO_CALLS = Object.freeze([]);
const NO_BEDS = Object.freeze({});

const calls = (rhythms) =>
  Object.freeze(Object.entries(rhythms).map(([call, every]) => Object.freeze({ call, every })));

const SEA_CALLS = Object.freeze({
  [OPEN_SEA]: calls({ [HULL_LAP]: 4.2 }),
  [SEA_SHALLOWS]: calls({ [BUBBLES]: 7, [REEF_CRACKLE]: 9 }),
  [SEA_REEF]: calls({ [REEF_CRACKLE]: 2.6, [BUBBLES]: 9 }),
  [SEA_WRECK]: calls({ [REEF_CRACKLE]: 8, [DEEP_GROAN]: 23, [BUBBLES]: 11 }),
  [SEA_BLUE]: calls({ [FAR_SONG]: 27, [BUBBLES]: 12 }),
  [SEA_DEEP]: calls({ [FAR_SONG]: 36, [DEEP_GROAN]: 29, [BUBBLES]: 17 }),
});

const beds = (surf, water, current) =>
  Object.freeze({ 'surf-above': surf, underwater: water, 'deep-current': current });

const SEA_BEDS = Object.freeze({
  [SEA_SHALLOWS]: beds(0.9, 0.55, 0),
  [SEA_REEF]: beds(0.5, 0.75, 0.1),
  [SEA_WRECK]: beds(0.25, 0.7, 0.35),
  [SEA_BLUE]: beds(0.15, 0.65, 0.55),
  [SEA_DEEP]: beds(0, 0.4, 0.95),
});

export const SEA_ECHOES = Object.freeze({
  [SEA_SHALLOWS]: 0.16,
  [SEA_REEF]: 0.2,
  [SEA_WRECK]: 0.28,
  [SEA_BLUE]: 0.36,
  [SEA_DEEP]: 0.46,
});

export const listSeaCalls = (regionId) => SEA_CALLS[regionId] ?? NO_CALLS;

export const listSeaBeds = (regionId) => SEA_BEDS[regionId] ?? NO_BEDS;
