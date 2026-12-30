import { RegionId } from '../regionIds.js';
import { TILE_SIZE } from '../terrain.js';
import { AirLevel, readAir } from './air.js';
import { PIER_REGION, PIER_STEPS, feetSpotOf, isAtSea, isSubmerged } from './seaPlaces.js';
import { diveFromPier, diveHere, embark, land, surface, boatPlaceOf, isBelowBoat } from './voyage.js';

export const SeaAct = Object.freeze({
  EMBARK: 'embark',
  LAND: 'land',
  DIVE_FROM_PIER: 'dive-from-pier',
  DIVE: 'dive',
  SURFACE: 'surface',
});

const LADDER = Object.freeze({
  left: 10 * TILE_SIZE,
  right: 18 * TILE_SIZE,
  top: 46 * TILE_SIZE,
  bottom: 48 * TILE_SIZE,
});
const LADDER_MIDDLE = Object.freeze({ x: 17 * TILE_SIZE, y: 47 * TILE_SIZE, area: LADDER });
const THIN_AIR = Object.freeze([AirLevel.LOW, AirLevel.LAST, AirLevel.NONE]);
const NONE = Object.freeze([]);

const crossing = (act, label, place = null) => Object.freeze({ act, label, ...place });

const FROM_PIER = Object.freeze([
  crossing(SeaAct.EMBARK, 'Embarcar no Volta-Já', PIER_STEPS.BOAT),
  crossing(SeaAct.DIVE_FROM_PIER, 'Mergulhar do píer', PIER_STEPS.WATER),
]);

export const listCrossings = ({ sea }, regionId) => {
  if (regionId === PIER_REGION) return FROM_PIER;
  if (regionId !== RegionId.OPEN_SEA) return NONE;
  if (sea.isAboard) return [crossing(SeaAct.LAND, 'Desembarcar no píer', LADDER_MIDDLE)];
  return [
    crossing(SeaAct.LAND, 'Subir no píer', LADDER_MIDDLE),
    crossing(SeaAct.EMBARK, 'Subir no bote', feetSpotOf(boatPlaceOf(sea))),
  ];
};

export const fallbackCrossing = (state, regionId, location) => {
  if (!isAtSea(regionId)) return null;
  if (!isSubmerged(regionId)) return crossing(SeaAct.DIVE, 'Mergulhar');
  return crossing(SeaAct.SURFACE, isBelowBoat(state, regionId, location) ? 'Subir no bote' : 'Subir');
};

export const needsAir = (state) => THIN_AIR.includes(readAir(state)?.level);

export const cross = (state, act, { regionId, location }) => {
  switch (act) {
    case SeaAct.EMBARK:
      return embark(state);
    case SeaAct.LAND:
      return land(state);
    case SeaAct.DIVE_FROM_PIER:
      return diveFromPier(state);
    case SeaAct.SURFACE:
      return surface(state, regionId, location);
    default:
      return diveHere(state, location);
  }
};
