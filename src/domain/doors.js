import { Direction } from './direction.js';
import { isStandable } from './location.js';
import { Prop } from './props.js';
import { REGIONS, resolveArrival } from './regions.js';
import { TILE_SIZE } from './terrain.js';

const HOUSE_DOOR_COLUMN = 2;

const describeEntrance = ({ column, row }, interiorId) => ({
  doorId: interiorId,
  x: (column + HOUSE_DOOR_COLUMN + 1) * TILE_SIZE,
  y: (row + 1.5) * TILE_SIZE,
  label: `Entrar: ${REGIONS[interiorId].name}`,
  destination: { regionId: interiorId, doorId: interiorId },
  arrival: { column: column + HOUSE_DOOR_COLUMN + 0.5, row: row + 1, facing: Direction.DOWN },
});

const describeWayOut = ({ column, row }, regionId, outsideId) => ({
  doorId: regionId,
  x: (column + 1) * TILE_SIZE,
  y: (row + 0.5) * TILE_SIZE,
  label: `Sair: ${REGIONS[outsideId].name}`,
  destination: { regionId: outsideId, doorId: regionId },
  arrival: { column: column + 0.5, row: row - 1, facing: Direction.UP },
});

export const findDoors = (regionId, map) => {
  const { buildings, interior } = REGIONS[regionId];
  if (interior) {
    return map.props
      .filter(({ type }) => type === Prop.DOOR_MAT)
      .map((mat) => describeWayOut(mat, regionId, interior.outsideId));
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
