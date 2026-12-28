import { Direction } from '../domain/direction.js';
import { listMisplaced } from '../domain/home/checkPiece.js';
import { FURNITURE, Use, isFurniture, isFurnitureItem } from '../domain/home/furniture.js';
import { HEIRLOOMS, HeirloomId, isHeirloomId } from '../domain/home/heirlooms.js';
import { homeShellOf } from '../domain/home/homeMap.js';
import { isResidenceLevel } from '../domain/home/residences.js';
import { isCount, isInside, isKnown, isRecord, isSlotList } from './schemaChecks.js';

const MADE_ID = /^f([1-9]\d*)$/;

const areUnique = (values) => new Set(values).size === values.length;

const isMadeId = (furnitureId, lastId) => {
  const [, number] = (typeof furnitureId === 'string' && furnitureId.match(MADE_ID)) || [];
  return number !== undefined && Number(number) <= lastId;
};

const isOwnPiece = ({ furnitureId, kind }, lastId) =>
  isHeirloomId(furnitureId)
    ? HEIRLOOMS.some((piece) => piece.furnitureId === furnitureId && piece.kind === kind)
    : isMadeId(furnitureId, lastId) && isFurnitureItem(kind);

const slotsOf = ({ furnitureId, kind }) =>
  furnitureId === HeirloomId.CHEST ? 0 : FURNITURE[kind].storageSlots;

const isPiece =
  ({ level, lastId }) =>
  (piece) =>
    isRecord(piece) &&
    typeof piece.kind === 'string' &&
    isFurniture(piece.kind) &&
    isOwnPiece(piece, lastId) &&
    isKnown(Direction, piece.facing) &&
    isInside(homeShellOf({ level }), piece) &&
    isSlotList(piece.storage, slotsOf(piece));

const hasEssentials = (furniture) =>
  Object.values(HeirloomId).every((id) => furniture.some(({ furnitureId }) => furnitureId === id)) &&
  furniture.some(({ kind }) => FURNITURE[kind].use === Use.SLEEP);

const areWithinLimits = (furniture) =>
  furniture.every(
    ({ kind }) => furniture.filter((piece) => piece.kind === kind).length <= FURNITURE[kind].limit,
  );

export const isHome = (home) =>
  isRecord(home) &&
  isResidenceLevel(home.level) &&
  isCount(home.lastId) &&
  Array.isArray(home.furniture) &&
  home.furniture.every(isPiece(home)) &&
  areUnique(home.furniture.map(({ furnitureId }) => furnitureId)) &&
  hasEssentials(home.furniture) &&
  areWithinLimits(home.furniture) &&
  listMisplaced(home).length === 0;
