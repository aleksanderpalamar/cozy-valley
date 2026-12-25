import { countBuildings } from '../domain/construction.js';
import { SPECIES, SpeciesId } from '../domain/livestock.js';
import { PROPERTY_ID } from '../domain/property.js';
import { regionMapOf } from '../domain/regionMaps.js';
import { STRUCTURES, StructureKind, coveredTiles } from '../domain/structures.js';
import { tileKey } from '../domain/tiles.js';
import { isCount, isDuration, isInside, isKnown, isRecord, isSlotList } from './schemaChecks.js';

const MAX_NAME_LENGTH = 40;
const ID_PATTERNS = Object.freeze({ building: /^b([1-9]\d*)$/, animal: /^a([1-9]\d*)$/ });

const areUnique = (values) => new Set(values).size === values.length;

export const isLand = (land) =>
  isRecord(land) &&
  isRecord(land.cleared) &&
  Object.values(land.cleared).every((remaining) => remaining === null || isDuration(remaining));

const isIssuedId = (pattern, id, lastId) => {
  const [, number] = (typeof id === 'string' && id.match(pattern)) || [];
  return number !== undefined && Number(number) <= lastId;
};

const isBuilding = (lastId) => (building) =>
  isRecord(building) &&
  isIssuedId(ID_PATTERNS.building, building.buildingId, lastId) &&
  isKnown(StructureKind, building.kind) &&
  isInside(regionMapOf(PROPERTY_ID), building) &&
  isSlotList(building.storage, STRUCTURES[building.kind].storageSlots) &&
  isCount(building.feed) &&
  building.feed <= STRUCTURES[building.kind].troughSize;

const isName = (name) =>
  typeof name === 'string' && name.length > 0 && name.length <= MAX_NAME_LENGTH;

const isAnimal = (lastId) => (animal) =>
  isRecord(animal) &&
  isIssuedId(ID_PATTERNS.animal, animal.animalId, lastId) &&
  isKnown(SpeciesId, animal.speciesId) &&
  isName(animal.name) &&
  isDuration(animal.fedMs) &&
  animal.fedMs <= SPECIES[animal.speciesId].productMs &&
  typeof animal.hasProduct === 'boolean';

const areWithinLimits = (buildings) =>
  Object.values(StructureKind).every(
    (kind) => countBuildings({ buildings }, kind) <= STRUCTURES[kind].limit,
  );

const hasOwnTiles = (buildings) => areUnique(buildings.flatMap(coveredTiles).map(tileKey));

const areHoused = (animals, buildings) =>
  buildings.every(({ buildingId, kind }) => {
    const residents = animals.filter(({ homeId }) => homeId === buildingId);
    const isRightHome = residents.every(({ speciesId }) => SPECIES[speciesId].home === kind);
    return isRightHome && residents.length <= STRUCTURES[kind].stalls;
  }) && animals.every(({ homeId }) => buildings.some(({ buildingId }) => buildingId === homeId));

export const isHomestead = (homestead) =>
  isRecord(homestead) &&
  isCount(homestead.lastId) &&
  Array.isArray(homestead.buildings) &&
  homestead.buildings.every(isBuilding(homestead.lastId)) &&
  areWithinLimits(homestead.buildings) &&
  areUnique(homestead.buildings.map(({ buildingId }) => buildingId)) &&
  hasOwnTiles(homestead.buildings) &&
  Array.isArray(homestead.animals) &&
  homestead.animals.every(isAnimal(homestead.lastId)) &&
  areUnique(homestead.animals.map(({ animalId }) => animalId)) &&
  areHoused(homestead.animals, homestead.buildings);
