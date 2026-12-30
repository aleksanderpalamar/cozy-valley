import { inDeepLevels } from '../cave/caveLevels.js';
import { RegionId } from '../regionIds.js';
import { SEABED_IDS } from '../sea/seaPlaces.js';
import { biomeOf } from './ambientBeds.js';
import { LIGHTHOUSE_FLOORS } from './lighthouseSounds.js';
import { chooseSeasonalTrack } from './seasonalTrack.js';

export const PlaceTrack = Object.freeze({
  CEMETERY: 'cemetery',
});

export const silentMusic = () => null;

const always = (track) => () => track;

const REGION_MUSIC = Object.freeze({
  [RegionId.FARM]: chooseSeasonalTrack,
  [RegionId.ROAD]: chooseSeasonalTrack,
  [RegionId.VILLAGE]: chooseSeasonalTrack,
  [RegionId.BEACH]: chooseSeasonalTrack,
  [RegionId.CEMETERY]: always(PlaceTrack.CEMETERY),
  [RegionId.RUINS]: silentMusic,
  [RegionId.FOREST]: silentMusic,
  [RegionId.CAVE]: silentMusic,
  ...inDeepLevels(silentMusic),
  [RegionId.OPEN_SEA]: silentMusic,
  ...Object.fromEntries(SEABED_IDS.map((regionId) => [regionId, silentMusic])),
  ...Object.fromEntries(LIGHTHOUSE_FLOORS.map((regionId) => [regionId, silentMusic])),
});

export const musicOf = (regionId) => REGION_MUSIC[regionId] ?? REGION_MUSIC[biomeOf(regionId)];

export const chooseTrack = (state) => {
  const choose = musicOf(state.location?.regionId ?? RegionId.FARM) ?? silentMusic;
  return choose(state);
};
