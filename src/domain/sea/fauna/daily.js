import { isNightAt } from '../../time/dayPeriod.js';
import { SpeciesId } from '../speciesIds.js';

const NIGHT_WALKERS = Object.freeze([
  SpeciesId.OCTOPUS,
  SpeciesId.MORAY,
  SpeciesId.BLUE_CRAB,
  SpeciesId.REEF_SQUID,
  SpeciesId.REEF_SHRIMP,
  SpeciesId.SEA_URCHIN,
]);
const ALWAYS_AWAKE = Object.freeze([
  SpeciesId.LANTERN_FISH,
  SpeciesId.COMB_JELLY,
  SpeciesId.SPIDER_CRAB,
  SpeciesId.SEA_STAR,
]);

const AWAKE = 1;
const DROWSY = 0.5;

export const energyOf = (speciesId, clock) => {
  if (ALWAYS_AWAKE.includes(speciesId)) return AWAKE;
  return NIGHT_WALKERS.includes(speciesId) === isNightAt(clock) ? AWAKE : DROWSY;
};
