import { ItemId } from './items.js';
import { RegionId } from './regionIds.js';
import { Terrain } from './terrain.js';
import { DayPeriod } from './time/dayPeriod.js';

export const Habitat = Object.freeze({
  LAKE: 'lake',
  RIVER: 'river',
  SEA: 'sea',
  GROTTO: 'grotto',
});

const HABITATS = Object.freeze({
  [RegionId.FARM]: Habitat.LAKE,
  [RegionId.VILLAGE]: Habitat.LAKE,
  [RegionId.RUINS]: Habitat.LAKE,
  [RegionId.ROAD]: Habitat.RIVER,
  [RegionId.BEACH]: Habitat.SEA,
  [RegionId.CAVE]: Habitat.GROTTO,
});
const WATERS = Object.freeze([Terrain.WATER, Terrain.SEA, Terrain.CAVE_WATER]);

const { DAWN, MORNING, AFTERNOON, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const ANY_TIME = Object.freeze(Object.values(DayPeriod));
const DAYLIGHT = Object.freeze([DAWN, MORNING, AFTERNOON]);
const TWILIGHT = Object.freeze([DAWN, DUSK, NIGHT]);
const NIGHTFALL = Object.freeze([DUSK, NIGHT, LATE_NIGHT]);

const fish = (activeIn, weight, hits, zoneWidth, periodMs, ...habitats) =>
  Object.freeze({
    activeIn,
    weight,
    hits,
    zoneWidth,
    periodMs,
    habitats: Object.freeze(habitats),
  });

const { LAKE, RIVER, SEA, GROTTO } = Habitat;

export const FISH = Object.freeze({
  [ItemId.DEW_MINNOW]: fish(ANY_TIME, 60, 2, 0.34, 2400, LAKE, RIVER),
  [ItemId.WHISKER_FISH]: fish(DAYLIGHT, 30, 2, 0.28, 2100, LAKE),
  [ItemId.LANTERN_CARP]: fish(NIGHTFALL, 10, 3, 0.2, 1700, LAKE),
  [ItemId.STRIPED_DASHER]: fish(DAYLIGHT, 50, 2, 0.3, 1800, RIVER),
  [ItemId.MOSS_TROUT]: fish(TWILIGHT, 20, 3, 0.25, 1900, RIVER),
  [ItemId.TIDE_SARDINE]: fish(ANY_TIME, 60, 2, 0.34, 2200, SEA),
  [ItemId.SHELL_FISH]: fish(DAYLIGHT, 30, 2, 0.24, 2000, SEA),
  [ItemId.MOON_RAY]: fish(NIGHTFALL, 8, 3, 0.18, 1600, SEA),
  [ItemId.ECHO_FISH]: fish(ANY_TIME, 40, 3, 0.24, 2000, GROTTO),
});

export const findHabitat = (regionId, map, { column, row }) => {
  const isWater = WATERS.includes(map.terrain[row]?.[column]) && map.solid[row][column];
  return isWater ? (HABITATS[regionId] ?? null) : null;
};

export const listFish = (habitat) =>
  Object.keys(FISH).filter((itemId) => FISH[itemId].habitats.includes(habitat));

export const listActiveFish = (habitat, period) =>
  listFish(habitat).filter((itemId) => FISH[itemId].activeIn.includes(period));

export const chooseFish = (habitat, period, random) => {
  const species = listActiveFish(habitat, period);
  const total = species.reduce((sum, itemId) => sum + FISH[itemId].weight, 0);
  let remaining = random() * total;
  return (
    species.find((itemId) => {
      remaining -= FISH[itemId].weight;
      return remaining < 0;
    }) ?? species.at(-1)
  );
};
