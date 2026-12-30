import { breathe } from '../../src/domain/sea/air.js';
import { SeaAct, cross } from '../../src/domain/sea/crossings.js';
import { SEABED_IDS, feetSpotOf } from '../../src/domain/sea/seaPlaces.js';
import { observe } from '../../src/domain/sea/sightings.js';
import { SpeciesId } from '../../src/domain/sea/speciesIds.js';
import { TILE_SIZE } from '../../src/domain/terrain.js';

export const arrive = ({ state, trip }) => ({ ...state, location: { regionId: trip.regionId, ...trip.resumeAt } });

export const act = (state, seaAct) => {
  const result = cross(state, seaAct, { regionId: state.location?.regionId, location: state.location });
  return result.ok ? { ...result, state: arrive(result) } : result;
};

export const spend = (state, gameTime) => ({ ...state, sea: breathe(state, gameTime) });

export const feetTile = (location) => {
  const { x, y } = feetSpotOf(location);
  return { column: Math.floor(x / TILE_SIZE), row: Math.floor(y / TILE_SIZE) };
};

const isUnder = ({ location }) => location !== null && SEABED_IDS.includes(location.regionId);

const { EMBARK, LAND, DIVE, SURFACE } = SeaAct;

export const SEA_OPERATIONS = Object.freeze({
  seaTrip: (state, { any }) => {
    const start = act({ ...state, location: null, sea: { ...state.sea, isAboard: false, boat: null } }, EMBARK);
    const dive = act(start.state, DIVE);
    if (!dive.ok) return dive;
    const seen = observe(spend(dive.state, 20000), any(Object.values(SpeciesId))).state;
    const up = isUnder(seen) ? act(seen, SURFACE) : start;
    const home = act(up.state, LAND);
    return { ok: true, state: { ...home.state, location: state.location } };
  },
});
