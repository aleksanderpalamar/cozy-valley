import { RegionId } from '../regionIds.js';
import { TILE_SIZE } from '../terrain.js';
import { AirLevel, readAir } from './air.js';
import { PIER_AREA, PIER_REGION, feetSpotOf, isAtSea, isSubmerged } from './seaPlaces.js';
import { boatPlaceOf, diveHere, embark, isBelowBoat, land, surface, swimFromPier } from './voyage.js';

export const SeaAct = Object.freeze({
  FISH: 'fish',
  SWIM: 'swim',
  EMBARK: 'embark',
  LAND: 'land',
  DIVE: 'dive',
  SURFACE: 'surface',
});

const { FISH, SWIM, EMBARK, LAND, DIVE, SURFACE } = SeaAct;

const LADDER = Object.freeze({
  left: 10 * TILE_SIZE,
  right: 18 * TILE_SIZE,
  top: 46 * TILE_SIZE,
  bottom: 48 * TILE_SIZE,
});
const LADDER_MIDDLE = Object.freeze({ x: 17 * TILE_SIZE, y: 47 * TILE_SIZE, area: LADDER });
const PIER_MIDDLE = Object.freeze({
  x: (PIER_AREA.left + PIER_AREA.right) / 2,
  y: (PIER_AREA.top + PIER_AREA.bottom) / 2,
  area: PIER_AREA,
});
const THIN_AIR = Object.freeze([AirLevel.LOW, AirLevel.LAST, AirLevel.NONE]);
const NONE = Object.freeze([]);

const crossing = (act, label) => Object.freeze({ act, label, choices: null });
const menu = (label, choices, place = null) =>
  Object.freeze({ act: null, label, choices: Object.freeze(choices), ...place });

const FROM_PIER = Object.freeze([menu('Pescar, nadar ou entrar no barco', [FISH, SWIM, EMBARK], PIER_MIDDLE)]);
const BOAT_BY_PIER = Object.freeze([menu('Pescar, mergulhar ou sair do barco', [FISH, DIVE, LAND], LADDER_MIDDLE)]);
const ON_BOAT = menu('Pescar ou mergulhar', [FISH, DIVE]);
const SWIMMING = crossing(DIVE, 'Mergulhar');

export const listCrossings = ({ sea }, regionId) => {
  if (regionId === PIER_REGION) return FROM_PIER;
  if (regionId !== RegionId.OPEN_SEA) return NONE;
  if (sea.isAboard) return BOAT_BY_PIER;
  return [
    menu('Mergulhar ou subir no píer', [DIVE, LAND], LADDER_MIDDLE),
    menu('Mergulhar ou entrar no barco', [DIVE, EMBARK], feetSpotOf(boatPlaceOf(sea))),
  ];
};

export const fallbackCrossing = (state, regionId, location) => {
  if (!isAtSea(regionId)) return null;
  if (!isSubmerged(regionId)) return state.sea.isAboard ? ON_BOAT : SWIMMING;
  return crossing(SURFACE, isBelowBoat(state, regionId, location) ? 'Subir no barco' : 'Subir');
};

export const needsAir = (state) => THIN_AIR.includes(readAir(state)?.level);

export const cross = (state, act, { regionId, location }) => {
  switch (act) {
    case SWIM:
      return swimFromPier(state, location);
    case EMBARK:
      return embark(state);
    case LAND:
      return land(state);
    case SURFACE:
      return surface(state, regionId, location);
    default:
      return diveHere(state, location);
  }
};
