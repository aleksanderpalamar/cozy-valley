import { StructureKind } from '../structures.js';
import { PROPERTY_ID } from '../property.js';
import { REGIONS } from '../regions.js';
import { isSameTile } from '../tiles.js';
import { feetOf, tileOf } from './footing.js';
import { SoundCue } from './soundCues.js';

export const isIndoors = (regionId) => Boolean(REGIONS[regionId]?.interior);

export const isDoorBetween = (fromId, toId) =>
  fromId !== toId && (isIndoors(fromId) || isIndoors(toId));

const isAtGate = ({ homestead }, tile) =>
  homestead.buildings.some(
    (building) => building.kind === StructureKind.GATE && isSameTile(building, tile),
  );

const hasReachedGate = (state, previous) => {
  if (state.location.regionId !== PROPERTY_ID) return false;
  const tile = tileOf(feetOf(state.location));
  return !isSameTile(tile, tileOf(feetOf(previous.location))) && isAtGate(state, tile);
};

export const listPassageCues = (state, previous) => {
  const { location } = state;
  if (location === previous.location || !location || !previous.location) return [];
  if (location.regionId === previous.location.regionId) {
    return hasReachedGate(state, previous) ? [SoundCue.GATE] : [];
  }
  return isDoorBetween(previous.location.regionId, location.regionId) ? [SoundCue.DOOR] : [];
};
