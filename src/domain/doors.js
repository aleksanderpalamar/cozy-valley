import { Direction } from './direction.js';
import { isStandable } from './location.js';
import { Prop } from './props.js';
import { REGIONS, resolveArrival } from './regions.js';
import { STRUCTURES } from './structures.js';
import { TILE_SIZE } from './terrain.js';

const HOUSE_DOOR_COLUMN = 2;
const DOOR_COLUMNS = Object.freeze({ [Prop.LIGHTHOUSE]: 1, [Prop.TENT]: 0.5 });
const FLIGHT_VERBS = Object.freeze({
  [Prop.SPIRAL_STAIRS]: 'Subir',
  [Prop.HOUSE_STAIRS]: 'Subir',
  [Prop.FLOOR_HATCH]: 'Descer',
});

const resolveDoorColumn = (type) =>
  Object.values(STRUCTURES).find(({ prop }) => prop === type)?.doorColumn ??
  DOOR_COLUMNS[type] ??
  HOUSE_DOOR_COLUMN;

const describeEntrance = ({ type, column, row, buildingId = null }, interiorId) => {
  const left = column + resolveDoorColumn(type);
  return {
    doorId: buildingId ?? interiorId,
    x: (left + 1) * TILE_SIZE,
    y: (row + 1.5) * TILE_SIZE,
    label: `Entrar: ${REGIONS[interiorId].name}`,
    destination: {
      regionId: interiorId,
      doorId: interiorId,
      ...(buildingId && { buildingId }),
    },
    arrival: { column: left + 0.5, row: row + 1, facing: Direction.DOWN },
  };
};

const describeWayOut = ({ column, row }, regionId, outsideId, buildingId) => ({
  doorId: regionId,
  x: (column + 1) * TILE_SIZE,
  y: (row + 0.5) * TILE_SIZE,
  label: `Sair: ${REGIONS[outsideId].name}`,
  destination: { regionId: outsideId, doorId: buildingId ?? regionId },
  arrival: { column: column + 0.5, row: row - 1, facing: Direction.UP },
});

const describeFlight = ({ type, column, row }, regionId, nextId) => ({
  doorId: nextId,
  x: (column + 1) * TILE_SIZE,
  y: (row + 1.5) * TILE_SIZE,
  label: `${FLIGHT_VERBS[type]}: ${REGIONS[nextId].name}`,
  destination: { regionId: nextId, doorId: regionId },
  arrival: { column: column + 0.5, row: row + 1, facing: Direction.DOWN },
});

const findFlights = (regionId, { props }, { stairs }) =>
  props
    .filter(({ type }) => type in stairs)
    .map((flight) => describeFlight(flight, regionId, stairs[flight.type]));

export const findDoors = (regionId, map, buildingId = null) => {
  const { buildings, interior } = REGIONS[regionId];
  if (interior) {
    const waysOut = map.props
      .filter(({ type }) => type === Prop.DOOR_MAT)
      .map((mat) => describeWayOut(mat, regionId, interior.outsideId, buildingId));
    return [...waysOut, ...findFlights(regionId, map, interior)];
  }
  return map.props
    .filter(({ type }) => type in buildings)
    .map((house) => describeEntrance(house, buildings[house.type]));
};

export const resolveTripArrival = (
  regionId,
  map,
  { exitId = null, doorId = null, resumeAt = null },
) => {
  if (resumeAt && isStandable(map, resumeAt)) return resumeAt;
  return (
    findDoors(regionId, map).find((door) => door.doorId === doorId)?.arrival ??
    resolveArrival(map, exitId)
  );
};
