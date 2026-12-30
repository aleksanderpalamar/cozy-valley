import { weatherOf } from './climate/climate.js';
import { Weather } from './climate/weatherConfig.js';
import { inDeepLevels } from './cave/caveLevels.js';
import { ItemId } from './items.js';
import { RegionId } from './regionIds.js';
import { Terrain } from './terrain.js';
import { Season, seasonOf } from './time/calendar.js';
import { DayPeriod, periodOf } from './time/dayPeriod.js';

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
  [RegionId.FOREST]: Habitat.RIVER,
  [RegionId.BEACH]: Habitat.SEA,
  [RegionId.OPEN_SEA]: Habitat.SEA,
  [RegionId.CAVE]: Habitat.GROTTO,
  ...inDeepLevels(Habitat.GROTTO),
});
const WATERS = Object.freeze([Terrain.WATER, Terrain.SEA, Terrain.CAVE_WATER]);

const { DAWN, MORNING, AFTERNOON, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const ANY_TIME = Object.freeze(Object.values(DayPeriod));
const DAYLIGHT = Object.freeze([DAWN, MORNING, AFTERNOON]);
const TWILIGHT = Object.freeze([DAWN, DUSK, NIGHT]);
const NIGHTFALL = Object.freeze([DUSK, NIGHT, LATE_NIGHT]);

const fish = (activeIn, weight, hits, zoneWidth, periodMs, ...habitats) =>
  Object.freeze({
    seasons: YEAR_ROUND,
    weathers: ANY_WEATHER,
    activeIn,
    weight,
    hits,
    zoneWidth,
    periodMs,
    habitats: Object.freeze(habitats),
  });

const YEAR_ROUND = Object.freeze(Object.values(Season));
const MILD_SEASONS = Object.freeze([Season.SPRING, Season.SUMMER, Season.AUTUMN]);
const ANY_WEATHER = Object.freeze(Object.values(Weather));

const seasonal = (species, { seasons = YEAR_ROUND, weathers = ANY_WEATHER }) =>
  Object.freeze({ ...species, seasons, weathers });

const { LAKE, RIVER, SEA, GROTTO } = Habitat;

export const FISH = Object.freeze({
  [ItemId.DEW_MINNOW]: fish(ANY_TIME, 60, 2, 0.34, 2400, LAKE, RIVER),
  [ItemId.WHISKER_FISH]: seasonal(fish(DAYLIGHT, 30, 2, 0.28, 2100, LAKE), {
    seasons: MILD_SEASONS,
  }),
  [ItemId.LANTERN_CARP]: seasonal(fish(NIGHTFALL, 10, 3, 0.2, 1700, LAKE), {
    seasons: MILD_SEASONS,
  }),
  [ItemId.STRIPED_DASHER]: seasonal(fish(DAYLIGHT, 50, 2, 0.3, 1800, RIVER), {
    seasons: MILD_SEASONS,
  }),
  [ItemId.MOSS_TROUT]: fish(TWILIGHT, 20, 3, 0.25, 1900, RIVER),
  [ItemId.TIDE_SARDINE]: fish(ANY_TIME, 60, 2, 0.34, 2200, SEA),
  [ItemId.SHELL_FISH]: fish(DAYLIGHT, 30, 2, 0.24, 2000, SEA),
  [ItemId.MOON_RAY]: fish(NIGHTFALL, 8, 3, 0.18, 1600, SEA),
  [ItemId.ECHO_FISH]: fish(ANY_TIME, 40, 3, 0.24, 2000, GROTTO),
  [ItemId.FROST_FISH]: seasonal(fish(ANY_TIME, 35, 2, 0.28, 2000, LAKE, RIVER), {
    seasons: Object.freeze([Season.WINTER]),
  }),
  [ItemId.DRIZZLE_FISH]: seasonal(fish(ANY_TIME, 32, 2, 0.32, 2300, LAKE, RIVER, SEA), {
    weathers: Object.freeze([Weather.RAIN]),
  }),
});

const isShoreWater = ({ solid }, { column, row }) => solid[row][column];
const isOpenWater = (map, tile) => !isShoreWater(map, tile);

export const findHabitat = (regionId, map, { column, row }) => {
  const isFishable = regionId === RegionId.OPEN_SEA ? isOpenWater : isShoreWater;
  const isWater = WATERS.includes(map.terrain[row]?.[column]) && isFishable(map, { column, row });
  return isWater ? (HABITATS[regionId] ?? null) : null;
};

export const listFish = (habitat) =>
  Object.keys(FISH).filter((itemId) => FISH[itemId].habitats.includes(habitat));

const isActive = ({ activeIn, seasons, weathers }, { period, season, weather }) =>
  activeIn.includes(period) && seasons.includes(season) && weathers.includes(weather);

export const readMoment = (state) => ({
  period: periodOf(state.clock),
  season: seasonOf(state),
  weather: weatherOf(state),
});

export const listActiveFish = (habitat, moment) =>
  listFish(habitat).filter((itemId) => isActive(FISH[itemId], moment));

export const chooseFish = (habitat, moment, random) => {
  const species = listActiveFish(habitat, moment);
  const total = species.reduce((sum, itemId) => sum + FISH[itemId].weight, 0);
  let remaining = random() * total;
  return (
    species.find((itemId) => {
      remaining -= FISH[itemId].weight;
      return remaining < 0;
    }) ?? species.at(-1)
  );
};
