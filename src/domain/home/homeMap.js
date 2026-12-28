import { INTERIOR_LEGEND } from '../interiorLegend.js';
import { OLD_HOUSE_COLUMN, surround } from '../interiorRows.js';
import { RegionId } from '../regionIds.js';
import { regionMapOf } from '../regionMaps.js';
import { tileKey } from '../tiles.js';
import { createWorldMap } from '../worldMap.js';
import { FURNITURE, Layer, footprintOf, isSolidPiece, sizeOf } from './furniture.js';
import { RESIDENCES, residenceOf } from './residences.js';

const TABLE_TOP = 12;
const OLD_HOUSE_WIDTH = RESIDENCES[0].room[0].length;

const drawShell = ({ room }) =>
  createWorldMap(surround(room, OLD_HOUSE_COLUMN + OLD_HOUSE_WIDTH - room[0].length), INTERIOR_LEGEND).map;

const shells = new Map();

export const homeShellOf = (home) => {
  const residence = residenceOf(home);
  if (!shells.has(residence)) shells.set(residence, drawShell(residence));
  return shells.get(residence);
};

const findHost = (furniture, thing) =>
  furniture.find(
    (piece) =>
      FURNITURE[piece.kind].holdsThings &&
      footprintOf(piece).some(({ column, row }) => column === thing.column && row === thing.row),
  );

export const describePiece = (furniture) => (piece) => {
  const { furnitureId, kind, column, row, facing } = piece;
  const { layer } = FURNITURE[kind];
  const host = layer === Layer.SURFACE ? findHost(furniture, piece) : undefined;
  return {
    type: kind,
    column,
    row,
    furnitureId,
    facing,
    layer,
    size: sizeOf(piece),
    lift: host === undefined ? 0 : TABLE_TOP,
    baseRow: host?.row ?? row,
  };
};

export const furnish = (map, { furniture }) => {
  const taken = new Set(furniture.filter(isSolidPiece).flatMap(footprintOf).map(tileKey));
  return {
    ...map,
    solid: map.solid.map((cells, row) =>
      cells.map((isSolid, column) => isSolid || taken.has(tileKey({ column, row }))),
    ),
    props: [...map.props, ...furniture.map(describePiece(furniture))],
  };
};

const furnished = new WeakMap();

export const homeMapOf = (home) => {
  if (!furnished.has(home)) furnished.set(home, furnish(homeShellOf(home), home));
  return furnished.get(home);
};

export const livingMapOf = (state, regionId) =>
  regionId === RegionId.HOME ? homeMapOf(state.home) : regionMapOf(regionId);
