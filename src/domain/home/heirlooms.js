import { Direction } from '../direction.js';
import { FurnitureKind, HeirloomKind } from './furnitureKinds.js';

export const HeirloomId = Object.freeze({
  BOOKSHELF: 'heirloom-bookshelf',
  STOVE: 'heirloom-stove',
  DRESSER: 'heirloom-dresser',
  CHEST: 'home',
});

const heirloom = (furnitureId, kind, column, row) =>
  Object.freeze({ furnitureId, kind, column, row, facing: Direction.DOWN, storage: Object.freeze([]) });

export const HEIRLOOMS = Object.freeze([
  heirloom(HeirloomId.BOOKSHELF, FurnitureKind.BOOKSHELF, 16, 11),
  heirloom(HeirloomId.STOVE, HeirloomKind.STOVE, 18, 11),
  heirloom(HeirloomId.DRESSER, HeirloomKind.DRESSER, 25, 11),
  heirloom('heirloom-plant', FurnitureKind.HOUSE_PLANT, 29, 11),
  heirloom(HeirloomId.CHEST, FurnitureKind.CHEST, 16, 14),
  heirloom('heirloom-rug', FurnitureKind.RUG, 20, 14),
  heirloom('heirloom-bed', FurnitureKind.BED, 28, 14),
  heirloom('heirloom-chair', FurnitureKind.CHAIR, 17, 16),
  heirloom('heirloom-table', FurnitureKind.TABLE, 18, 16),
  heirloom('heirloom-other-chair', FurnitureKind.CHAIR, 20, 16),
  heirloom('heirloom-lamp', FurnitureKind.FLOOR_LAMP, 29, 17),
]);

const TREASURED = Object.freeze(Object.values(HeirloomId));

export const isTreasured = ({ furnitureId }) => TREASURED.includes(furnitureId);

export const isHeirloomId = (furnitureId) =>
  HEIRLOOMS.some((heirloomPiece) => heirloomPiece.furnitureId === furnitureId);

export const createHome = () => ({ level: 0, lastId: 0, furniture: [...HEIRLOOMS] });
