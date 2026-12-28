import { CAVE_ECHOES } from './caveSounds.js';
import { SILENT_BEDS, listAmbientBeds } from './ambientBeds.js';
import { listNatureCalls } from './natureCalls.js';
import { Shelter, feelWeather, shelterOf } from './surroundings.js';
import { RegionId } from '../regionIds.js';

const NO_CALLS = Object.freeze([]);
const OPEN_ECHO = 0;

const ECHOES = Object.freeze({ ...CAVE_ECHOES, [RegionId.RUINS]: 0.28 });

export const SILENT_SOUNDSCAPE = Object.freeze({
  beds: SILENT_BEDS,
  calls: NO_CALLS,
  shelter: Shelter.OPEN,
  echo: OPEN_ECHO,
  pulse: 1,
});

export const composeSoundscape = (state) => {
  if (state.location === null) return SILENT_SOUNDSCAPE;
  const { regionId } = state.location;
  const shelter = shelterOf(regionId);
  const weather = feelWeather(state);
  return {
    beds: listAmbientBeds(state, weather, shelter),
    calls: listNatureCalls(state, weather, shelter),
    shelter,
    echo: ECHOES[regionId] ?? OPEN_ECHO,
    pulse: weather.pulse,
  };
};
