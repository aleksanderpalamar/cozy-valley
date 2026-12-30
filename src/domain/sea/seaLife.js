import { RegionId } from '../regionIds.js';
import { Behavior } from './fauna/behaviors.js';
import { SpeciesId } from './speciesIds.js';

const { OPEN_SEA, SEA_SHALLOWS, SEA_REEF, SEA_WRECK, SEA_BLUE, SEA_DEEP } = RegionId;
const { SCHOOL, CRUISE, CRAWL, HOVER, DEN } = Behavior;

const group = (speciesId, behavior, count, [column, row], range) =>
  Object.freeze({ speciesId, behavior, count, home: Object.freeze({ column, row }), range });

export const SEA_LIFE = Object.freeze({
  [OPEN_SEA]: Object.freeze([
    group(SpeciesId.SPINNER_DOLPHIN, CRUISE, 3, [138, 26], 16),
    group(SpeciesId.GREEN_TURTLE, CRUISE, 1, [84, 58], 10),
  ]),
  [SEA_SHALLOWS]: Object.freeze([
    group(SpeciesId.SERGEANT_FISH, SCHOOL, 9, [10, 17], 6),
    group(SpeciesId.SILVERSIDE, SCHOOL, 12, [27, 15], 8),
    group(SpeciesId.SERGEANT_FISH, SCHOOL, 6, [40, 17], 4),
    group(SpeciesId.BLUE_CRAB, CRAWL, 3, [22, 20], 5),
    group(SpeciesId.BLUE_CRAB, CRAWL, 2, [10, 22], 4),
    group(SpeciesId.SEA_STAR, CRAWL, 4, [33, 16], 8),
    group(SpeciesId.SEAHORSE, HOVER, 2, [28, 11], 3),
    group(SpeciesId.REEF_SHRIMP, CRAWL, 3, [36, 19], 3),
  ]),
  [SEA_REEF]: Object.freeze([
    group(SpeciesId.PARROTFISH, SCHOOL, 5, [12, 13], 6),
    group(SpeciesId.BUTTERFLYFISH, SCHOOL, 4, [38, 12], 5),
    group(SpeciesId.BLUE_TANG, SCHOOL, 9, [24, 23], 7),
    group(SpeciesId.BLUE_TANG, SCHOOL, 6, [45, 24], 5),
    group(SpeciesId.SERGEANT_FISH, SCHOOL, 6, [22, 10], 4),
    group(SpeciesId.OCTOPUS, DEN, 1, [34, 17], 2),
    group(SpeciesId.REEF_SHRIMP, CRAWL, 4, [12, 25], 4),
    group(SpeciesId.SEA_STAR, CRAWL, 3, [40, 27], 6),
    group(SpeciesId.GREEN_TURTLE, CRUISE, 1, [30, 21], 10),
    group(SpeciesId.SEA_URCHIN, CRAWL, 4, [10, 18], 5),
  ]),
  [SEA_WRECK]: Object.freeze([
    group(SpeciesId.GROUPER, CRUISE, 1, [23, 15], 5),
    group(SpeciesId.MORAY, DEN, 1, [27, 13], 2),
    group(SpeciesId.SERGEANT_FISH, SCHOOL, 8, [23, 9], 5),
    group(SpeciesId.SEAHORSE, HOVER, 3, [12, 10], 3),
    group(SpeciesId.BLUE_CRAB, CRAWL, 3, [34, 14], 4),
    group(SpeciesId.OCTOPUS, DEN, 1, [36, 12], 2),
    group(SpeciesId.SEA_STAR, CRAWL, 3, [15, 21], 6),
  ]),
  [SEA_BLUE]: Object.freeze([
    group(SpeciesId.JACK, SCHOOL, 16, [32, 14], 12),
    group(SpeciesId.EAGLE_RAY, CRUISE, 2, [20, 17], 13),
    group(SpeciesId.GREEN_TURTLE, CRUISE, 2, [38, 19], 13),
    group(SpeciesId.SILVERSIDE, SCHOOL, 16, [46, 23], 8),
    group(SpeciesId.REEF_SQUID, SCHOOL, 5, [14, 22], 7),
    group(SpeciesId.SEA_STAR, CRAWL, 3, [30, 28], 7),
  ]),
  [SEA_DEEP]: Object.freeze([
    group(SpeciesId.LANTERN_FISH, SCHOOL, 12, [25, 9], 8),
    group(SpeciesId.LANTERN_FISH, SCHOOL, 8, [38, 17], 6),
    group(SpeciesId.COMB_JELLY, HOVER, 5, [13, 17], 7),
    group(SpeciesId.COMB_JELLY, HOVER, 4, [40, 16], 7),
    group(SpeciesId.SPIDER_CRAB, CRAWL, 2, [27, 22], 6),
    group(SpeciesId.REEF_SQUID, SCHOOL, 4, [20, 20], 6),
  ]),
});

export const listLife = (regionId) => SEA_LIFE[regionId] ?? [];
