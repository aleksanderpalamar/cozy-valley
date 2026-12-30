import { isStandable } from '../location.js';
import { RegionId } from '../regionIds.js';
import { regionMapOf } from '../regionMaps.js';
import { refillTank } from './air.js';
import { PIER, PIER_REGION, isAtSea } from './seaPlaces.js';

const { OPEN_SEA } = RegionId;

const isAfloat = (boat) => boat !== null && isStandable(regionMapOf(OPEN_SEA), boat);

const onPier = (state) => ({
  ...state,
  sea: { ...refillTank(state.sea), isAboard: false, boat: null },
  location: { regionId: PIER_REGION, ...PIER },
});

const onBoat = (state, boat) => ({
  ...state,
  sea: { ...refillTank(state.sea), isAboard: true, boat },
  location: { regionId: OPEN_SEA, ...boat },
});

const boatOf = ({ sea, location: { regionId, column, row, facing } }) =>
  sea.isAboard && regionId === OPEN_SEA ? { column, row, facing } : sea.boat;

export const returnSafely = (state) => {
  const { sea, location } = state;
  if (location === null || !isAtSea(location.regionId)) {
    return { ...state, sea: { ...refillTank(sea), isAboard: false, boat: null } };
  }
  const boat = boatOf(state);
  return isAfloat(boat) ? onBoat(state, boat) : onPier(state);
};
