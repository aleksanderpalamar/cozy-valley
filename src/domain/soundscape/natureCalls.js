import { isOpenAt } from '../openingHours.js';
import { PROPERTY_ID } from '../property.js';
import { RegionId } from '../regionIds.js';
import { StructureKind } from '../structures.js';
import { seasonOf } from '../time/calendar.js';
import { isNightAt } from '../time/dayPeriod.js';
import { biomeOf } from './ambientBeds.js';
import { listCaveCalls } from './caveSounds.js';
import { listFestivalCalls } from './festivalSounds.js';
import { listLighthouseCalls } from './lighthouseSounds.js';
import { HABITS, SPOT_SOURCES, Spot } from './natureHabits.js';
import { NatureCall } from './soundCues.js';
import { listSeaCalls } from './seaSounds.js';
import { SourceKind, sourcesIn } from './soundSources.js';
import { Shelter } from './surroundings.js';

const SEALED = Object.freeze([Shelter.UNDERGROUND, Shelter.UNDERWATER]);
const RAREST = 0.05;
const SNOW_HUSH = 0.6;
const BEHIND_WALLS = 0.5;
const HEN_RANGE = 10;
const FIRE_RANGE = 8;
const CRYSTAL_RANGE = 9;

const SHOP_LIFE = Object.freeze({
  [RegionId.CANTINA]: Object.freeze({ call: NatureCall.CROCKERY, every: 11 }),
  [RegionId.LIBRARY]: Object.freeze({ call: NatureCall.PAGE, every: 14 }),
  [RegionId.POST_OFFICE]: Object.freeze({ call: NatureCall.STAMP, every: 15 }),
  [RegionId.EMPORIUM]: Object.freeze({ call: NatureCall.SHELF, every: 17 }),
});

const around = (call, every, level = 1) => ({ call, every, level, sources: null, range: 0 });

const localized = (call, every, sources, range, level = 1) => ({ call, every, level, sources, range });

const rateOf = (habit, state, { rain, snow }) => {
  const { hours, seasons, places } = habit;
  const place = places[biomeOf(state.location.regionId)] ?? 0;
  if (place === 0) return 0;
  const weather = (1 + (habit.rain - 1) * rain) * (1 - SNOW_HUSH * snow);
  return place * seasons[seasonOf(state)] * hours(state.clock) * weather;
};

const locate = ({ spot, call, range, level }, every, state) => {
  if (spot === Spot.AROUND) return around(call, every, level);
  const sources = SPOT_SOURCES[spot].flatMap((kind) => sourcesIn(state, state.location.regionId, kind));
  return localized(call, every, sources, range, level);
};

const listWildlife = (state, weather, shelter) => {
  if (SEALED.includes(shelter)) return [];
  const isInside = shelter === Shelter.INDOORS;
  return HABITS.flatMap((habit) => {
    if (isInside && habit.spot === Spot.SHORE) return [];
    const rate = rateOf(habit, state, weather) * (isInside ? BEHIND_WALLS : 1);
    if (rate < RAREST) return [];
    const every = habit.every / rate;
    if (isInside) return [around(habit.call, every, habit.level * BEHIND_WALLS)];
    return [locate(habit, every, state)];
  });
};

const listWeather = ({ rain, isStorm }, shelter) => {
  if (rain < RAREST || SEALED.includes(shelter)) return [];
  const isInside = shelter === Shelter.INDOORS;
  const drop = isInside ? NatureCall.WINDOW_DROP : NatureCall.RAINDROP;
  return [
    around(drop, 0.7 / (0.4 + rain)),
    ...(isStorm ? [around(NatureCall.THUNDER, 38)] : []),
  ];
};

const listHens = ({ homestead, location, clock }) => {
  if (homestead.animals.length === 0 || isNightAt(clock)) return [];
  const isHomeTo = (buildingId) => homestead.animals.some(({ homeId }) => homeId === buildingId);
  if (location.regionId === RegionId.COOP) {
    return isHomeTo(location.buildingId) ? [around(NatureCall.HEN, 5)] : [];
  }
  if (location.regionId !== PROPERTY_ID) return [];
  const coops = homestead.buildings
    .filter(({ kind, buildingId }) => kind === StructureKind.COOP && isHomeTo(buildingId))
    .map(({ column, row }) => ({ column: column + 1.5, row }));
  return coops.length === 0 ? [] : [localized(NatureCall.HEN, 9, coops, HEN_RANGE, 0.6)];
};

const listRooms = (state) => {
  const { clock, location: { regionId } } = state;
  const life = SHOP_LIFE[regionId];
  const fires = sourcesIn(state, regionId, SourceKind.FIRE);
  const crystals = sourcesIn(state, regionId, SourceKind.CRYSTAL);
  return [
    ...(life && isOpenAt(regionId, clock) ? [around(life.call, life.every)] : []),
    ...(fires.length > 0 ? [localized(NatureCall.CRACKLE, 0.9, fires, FIRE_RANGE)] : []),
    ...(crystals.length > 0
      ? [localized(NatureCall.CRYSTAL, 13, crystals, CRYSTAL_RANGE)]
      : []),
    ...[...listCaveCalls(regionId), ...listSeaCalls(regionId)].map(({ call, every }) => around(call, every)),
  ];
};

export const listNatureCalls = (state, weather, shelter) => [
  ...listWildlife(state, weather, shelter),
  ...listWeather(weather, shelter),
  ...listHens(state),
  ...listRooms(state),
  ...[...listFestivalCalls(state), ...listLighthouseCalls(state)].map(({ call, every }) => around(call, every)),
];
