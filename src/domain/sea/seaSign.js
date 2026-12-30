import { REGIONS } from '../regions.js';
import { RegionId } from '../regionIds.js';
import { distanceInTiles, isSubmerged, seabedBelow, toSurface } from './seaPlaces.js';
import { boatPlaceOf } from './voyage.js';

const ARROWS = Object.freeze(['→', '↘', '↓', '↙', '←', '↖', '↑', '↗']);
const HERE = 1.5;

const arrowTo = (from, to) => {
  const turn = Math.atan2(to.row - from.row, to.column - from.column) / (Math.PI / 4);
  return ARROWS[(Math.round(turn) + ARROWS.length) % ARROWS.length];
};

const describeBoat = (sea, place) => {
  if (sea.isAboard) return [];
  const boat = boatPlaceOf(sea);
  const distance = distanceInTiles(place, boat);
  return [distance <= HERE ? 'Barco: bem aqui em cima' : `Barco: ${arrowTo(place, boat)} ${Math.round(distance)} m`];
};

const describeBottom = (place) => {
  const regionId = seabedBelow(place);
  return regionId === null
    ? { level: 'Superfície', hint: null }
    : { level: `Superfície · fundo a ${REGIONS[regionId].depth} m`, hint: REGIONS[regionId].name };
};

export const describeSeaSign = ({ sea }, regionId, location) => {
  if (isSubmerged(regionId)) {
    const { name, depth } = REGIONS[regionId];
    return { level: `Fundo · ${depth} m`, name, ways: describeBoat(sea, toSurface(regionId, location)), ahead: null };
  }
  const { level, hint } = describeBottom(location);
  const ways = [...(hint === null ? [] : [`Embaixo: ${hint}`]), ...describeBoat(sea, location)];
  return { level, name: REGIONS[RegionId.OPEN_SEA].name, ways, ahead: null };
};
