import { FailureReason, failure } from '../failureReason.js';
import { RegionId } from '../regionIds.js';
import { chooseSource, refillTank } from './air.js';
import { checkDepth } from './depthRules.js';
import {
  MOORING,
  PIER,
  PIER_REGION,
  distanceInTiles,
  findFreeSpot,
  landingOf,
  seabedBelow,
  toOpenSea,
  toSeabed,
  toSurface,
} from './seaPlaces.js';

const { OPEN_SEA } = RegionId;
const SEARCH_TILES = 9;
const SHORE_TILES = 4;
const BOAT_AT_HAND = 2.5;

const moved = (state, sea, trip) => ({ ok: true, state: { ...state, sea }, trip });

export const boatPlaceOf = ({ boat }) => boat ?? MOORING;

export const isBelowBoat = ({ sea }, regionId, place) =>
  distanceInTiles(toSurface(regionId, place), boatPlaceOf(sea)) <= BOAT_AT_HAND;

const aboard = (sea) => ({ ...refillTank(sea), isAboard: true });

export const embark = (state) =>
  moved(state, aboard(state.sea), { regionId: OPEN_SEA, resumeAt: boatPlaceOf(state.sea) });

export const land = (state) =>
  moved(state, { ...refillTank(state.sea), isAboard: false, boat: null }, { regionId: PIER_REGION, resumeAt: PIER });

const enterWater = (state, regionId, resumeAt, boat) => {
  const check = checkDepth(state, regionId);
  if (!check.ok) return check;
  const sea = { ...state.sea, isAboard: false, boat, source: chooseSource(state) };
  return moved(state, sea, { regionId, resumeAt });
};

export const swimFromPier = (state, place) => {
  const resumeAt = findFreeSpot(OPEN_SEA, toOpenSea(landingOf(place)), SEARCH_TILES);
  if (resumeAt === null) return failure(FailureReason.NO_WATER);
  return moved(state, { ...refillTank(state.sea), isAboard: false, boat: null }, { regionId: OPEN_SEA, resumeAt });
};

const seabedNear = (place) =>
  seabedBelow(place) ?? seabedBelow({ ...place, column: place.column + SHORE_TILES });

export const diveHere = (state, place) => {
  const regionId = seabedNear(place);
  const spot = regionId && findFreeSpot(regionId, toSeabed(regionId, place), SEARCH_TILES);
  if (!spot) return failure(FailureReason.NO_SEABED);
  return enterWater(state, regionId, spot, state.sea.isAboard ? place : state.sea.boat);
};

export const surface = (state, regionId, place) => {
  if (isBelowBoat(state, regionId, place)) return embark(state);
  const resumeAt = findFreeSpot(OPEN_SEA, toSurface(regionId, place), SEARCH_TILES) ?? boatPlaceOf(state.sea);
  return moved(state, state.sea, { regionId: OPEN_SEA, resumeAt });
};

export const returnToSupport = (state) => (state.sea.boat === null ? land(state) : embark(state));
