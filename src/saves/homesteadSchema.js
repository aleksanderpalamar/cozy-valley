import { SPECIES, SpeciesId } from '../domain/livestock.js';
import { STRUCTURES, StructureKind, coveredTiles } from '../domain/structures.js';
import { tileKey } from '../domain/tiles.js';
import { isCount, isDuration, isKnown, isRecord, isSlotList } from './schemaChecks.js';

const areUnique = (values) => new Set(values).size === values.length;

export const isLand = (land) =>
  isRecord(land) &&
  isRecord(land.cleared) &&
  Object.values(land.cleared).every((remaining) => remaining === null || isDuration(remaining));

const isId = (value) => typeof value === 'string' && value.length > 0;

const isBuilding = (building) =>
  isRecord(building) &&
  isId(building.buildingId) &&
  isKnown(StructureKind, building.kind) &&
  isCount(building.column) &&
  isCount(building.row) &&
  isSlotList(building.storage, STRUCTURES[building.kind].storageSlots) &&
  isCount(building.feed) &&
  building.feed <= STRUCTURES[building.kind].troughSize;

const isAnimal = (animal) =>
  isRecord(animal) &&
  isId(animal.animalId) &&
  isKnown(SpeciesId, animal.speciesId) &&
  isId(animal.name) &&
  isDuration(animal.fedMs) &&
  typeof animal.hasProduct === 'boolean';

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
  homestead.buildings.every(isBuilding) &&
  areUnique(homestead.buildings.map(({ buildingId }) => buildingId)) &&
  hasOwnTiles(homestead.buildings) &&
  Array.isArray(homestead.animals) &&
  homestead.animals.every(isAnimal) &&
  areUnique(homestead.animals.map(({ animalId }) => animalId)) &&
  areHoused(homestead.animals, homestead.buildings);
