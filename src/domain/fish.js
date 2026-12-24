import { ItemId } from './items.js';
import { RegionId } from './regionIds.js';
import { Terrain } from './terrain.js';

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

const fish = (weight, hits, zoneWidth, periodMs, ...habitats) =>
  Object.freeze({ weight, hits, zoneWidth, periodMs, habitats: Object.freeze(habitats) });

const { LAKE, RIVER, SEA, GROTTO } = Habitat;

export const FISH = Object.freeze({
  [ItemId.DEW_MINNOW]: fish(60, 2, 0.34, 2400, LAKE, RIVER),
  [ItemId.WHISKER_FISH]: fish(30, 2, 0.28, 2100, LAKE),
  [ItemId.LANTERN_CARP]: fish(10, 3, 0.2, 1700, LAKE),
  [ItemId.STRIPED_DASHER]: fish(50, 2, 0.3, 1800, RIVER),
  [ItemId.MOSS_TROUT]: fish(20, 3, 0.25, 1900, RIVER),
  [ItemId.TIDE_SARDINE]: fish(60, 2, 0.34, 2200, SEA),
  [ItemId.SHELL_FISH]: fish(30, 2, 0.24, 2000, SEA),
  [ItemId.MOON_RAY]: fish(8, 3, 0.18, 1600, SEA),
  [ItemId.ECHO_FISH]: fish(40, 3, 0.24, 2000, GROTTO),
});

export const findHabitat = (regionId, map, { column, row }) => {
  const isWater = WATERS.includes(map.terrain[row]?.[column]) && map.solid[row][column];
  return isWater ? (HABITATS[regionId] ?? null) : null;
};

export const listFish = (habitat) =>
  Object.keys(FISH).filter((itemId) => FISH[itemId].habitats.includes(habitat));

export const chooseFish = (habitat, random) => {
  const species = listFish(habitat);
  const total = species.reduce((sum, itemId) => sum + FISH[itemId].weight, 0);
  let remaining = random() * total;
  return (
    species.find((itemId) => {
      remaining -= FISH[itemId].weight;
      return remaining < 0;
    }) ?? species.at(-1)
  );
};
