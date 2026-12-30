import { RegionId } from '../regionIds.js';
import { REGIONS } from '../regions.js';
import { Season, seasonOf } from '../time/calendar.js';
import { breezeUnder } from './canopySound.js';
import { feetOf } from './footing.js';
import { NOWHERE, hearNearest } from './hearing.js';
import { airInside } from './lighthouseSounds.js';
import { listSeaBeds } from './seaSounds.js';
import { SourceKind, sourcesIn } from './soundSources.js';
import { Shelter } from './surroundings.js';

export const Bed = Object.freeze({
  DRIZZLE: 'drizzle',
  DOWNPOUR: 'downpour',
  WIND: 'wind',
  LEAVES: 'leaves',
  RIVER: 'river',
  LAKE: 'lake',
  SEA: 'sea',
  FOUNTAIN: 'fountain',
  FIRE: 'fire',
  ROOF: 'roof',
  GROTTO: 'grotto',
  UNDERWATER: 'underwater',
  DEEP_CURRENT: 'deep-current',
  SURF_ABOVE: 'surf-above',
});

const HEAVY_RAIN = 0.45;
const SNOW_HUSH = 0.6;
const RAIN_COVER = 0.45;

const biome = (wind, leaves) => Object.freeze({ wind, leaves });

const BIOMES = Object.freeze({
  [RegionId.FARM]: biome(0.22, 0.35),
  [RegionId.ROAD]: biome(0.24, 0.6),
  [RegionId.VILLAGE]: biome(0.16, 0.25),
  [RegionId.RUINS]: biome(0.55, 0.22),
  [RegionId.BEACH]: biome(0.34, 0.08),
  [RegionId.CEMETERY]: biome(0.3, 0.5),
  [RegionId.FOREST]: biome(0.3, 0.7),
  [RegionId.CAVE]: biome(0, 0),
  [RegionId.OPEN_SEA]: biome(0.42, 0),
});
const STILL = biome(0, 0);

const SEASONS = Object.freeze({
  [Season.SPRING]: biome(0.8, 0.8),
  [Season.SUMMER]: biome(0.6, 1),
  [Season.AUTUMN]: biome(1.25, 1.2),
  [Season.WINTER]: biome(1.1, 0.12),
});

const RANGES = Object.freeze({
  [Bed.RIVER]: Object.freeze({ kind: SourceKind.RIVER, tiles: 14 }),
  [Bed.LAKE]: Object.freeze({ kind: SourceKind.LAKE, tiles: 9 }),
  [Bed.SEA]: Object.freeze({ kind: SourceKind.SEA, tiles: 34 }),
  [Bed.FOUNTAIN]: Object.freeze({ kind: SourceKind.FOUNTAIN, tiles: 11 }),
  [Bed.FIRE]: Object.freeze({ kind: SourceKind.FIRE, tiles: 8 }),
});

export const SILENT_BEDS = Object.freeze(
  Object.fromEntries(Object.values(Bed).map((bed) => [bed, NOWHERE])),
);

const SEALED = Object.freeze([Shelter.UNDERGROUND, Shelter.UNDERWATER]);
const OPEN_SWELL = 0.55;

const everywhere = (level) => ({ level: Math.min(1, Math.max(0, level)), pan: 0 });

export const biomeOf = (regionId) => REGIONS[regionId]?.interior?.outsideId ?? regionId;

const hearRain = ({ rain }, shelter) => {
  if (SEALED.includes(shelter)) return {};
  const beds = {
    [Bed.DRIZZLE]: everywhere(rain / HEAVY_RAIN),
    [Bed.DOWNPOUR]: everywhere((rain - HEAVY_RAIN) / (1 - HEAVY_RAIN)),
  };
  return shelter === Shelter.INDOORS ? { ...beds, [Bed.ROOF]: everywhere(rain) } : beds;
};

const hearAir = (state, { gale, rain, snow }) => {
  const open = BIOMES[biomeOf(state.location.regionId)] ?? STILL;
  const { wind, leaves } = breezeUnder(state, open);
  const season = SEASONS[seasonOf(state)];
  const hush = 1 - SNOW_HUSH * snow;
  return {
    [Bed.WIND]: everywhere(Math.max(wind * season.wind, airInside(state.location.regionId).wind) + (wind > 0 ? gale : 0) * 0.5),
    [Bed.LEAVES]: everywhere((leaves * season.leaves + leaves * gale) * hush * (1 - RAIN_COVER * rain)),
  };
};

const hearSea = ({ location: { regionId } }, { gale }) => {
  if (regionId === RegionId.OPEN_SEA) return { [Bed.SEA]: everywhere(OPEN_SWELL + gale * 0.4) };
  return Object.fromEntries(
    Object.entries(listSeaBeds(regionId)).map(([bed, level]) => [bed, everywhere(level)]),
  );
};

const hearSurf = ({ location }) => {
  const { sea } = airInside(location.regionId);
  return sea > 0 ? { [Bed.SEA]: everywhere(sea) } : {};
};

const hearWaters = (state) => {
  const { location } = state;
  const listener = feetOf(location);
  return Object.fromEntries(
    Object.entries(RANGES).map(([bed, { kind, tiles }]) => [
      bed,
      hearNearest(listener, sourcesIn(state, location.regionId, kind), tiles),
    ]),
  );
};

export const listAmbientBeds = (state, weather, shelter) => ({
  ...SILENT_BEDS,
  ...hearRain(weather, shelter),
  ...hearAir(state, weather),
  ...hearWaters(state),
  ...hearSurf(state),
  ...hearSea(state, weather),
  [Bed.GROTTO]: everywhere(shelter === Shelter.UNDERGROUND ? 1 : 0),
});
