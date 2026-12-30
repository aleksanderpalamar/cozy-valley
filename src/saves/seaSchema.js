import { Direction } from '../domain/direction.js';
import { AirSource, FULL_AIR } from '../domain/sea/seaState.js';
import { SpeciesId } from '../domain/sea/speciesIds.js';
import { isDuration, isKnown, isRecord } from './schemaChecks.js';

const isShare = (value) => isDuration(value) && value <= FULL_AIR;

const isBoat = (boat) =>
  boat === null ||
  (isRecord(boat) &&
    Number.isFinite(boat.column) &&
    Number.isFinite(boat.row) &&
    isKnown(Direction, boat.facing));

const areSightings = (sightings) =>
  Array.isArray(sightings) &&
  sightings.every((speciesId) => isKnown(SpeciesId, speciesId)) &&
  new Set(sightings).size === sightings.length;

export const isSea = (sea) =>
  isRecord(sea) &&
  typeof sea.isAboard === 'boolean' &&
  isBoat(sea.boat) &&
  isKnown(AirSource, sea.source) &&
  isShare(sea.breath) &&
  isShare(sea.tank) &&
  areSightings(sea.sightings);
