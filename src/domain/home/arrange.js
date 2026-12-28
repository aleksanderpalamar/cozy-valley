import { FailureReason, failure } from '../failureReason.js';
import { createInventory, removeAt, removeItem } from '../inventory.js';
import { pickUp } from '../load.js';
import { includesTile } from '../tiles.js';
import { checkPiece } from './checkPiece.js';
import { FURNITURE, Layer, Use, footprintOf } from './furniture.js';
import { isTreasured } from './heirlooms.js';
import { findPiece, updatePiece } from './pieces.js';

const TOP_LAYERS = Object.freeze([Layer.SURFACE, Layer.WALL]);

const listThingsOn = ({ furniture }, piece) =>
  FURNITURE[piece.kind].holdsThings
    ? furniture.filter(
        (thing) =>
          FURNITURE[thing.kind].layer === Layer.SURFACE &&
          footprintOf(piece).some((tile) => includesTile(footprintOf(thing), tile)),
      )
    : [];

const byReach = (first, second) =>
  Number(TOP_LAYERS.includes(FURNITURE[second.kind].layer)) -
    Number(TOP_LAYERS.includes(FURNITURE[first.kind].layer)) ||
  Number(FURNITURE[first.kind].layer === Layer.COVER) -
    Number(FURNITURE[second.kind].layer === Layer.COVER);

export const findPieceAt = ({ furniture }, tile) =>
  furniture.filter((piece) => includesTile(footprintOf(piece), tile)).sort(byReach)[0] ?? null;

const countKind = ({ furniture }, kind) => furniture.filter((piece) => piece.kind === kind).length;

const takeFromBag = (inventory, kind, slotIndex) =>
  inventory[slotIndex]?.itemId === kind
    ? removeAt(inventory, slotIndex, 1)
    : removeItem(inventory, kind, 1);

export const placePiece = (state, { kind, column, row, facing, playerTiles, slotIndex = null }) => {
  const { home, inventory } = state;
  if (countKind(home, kind) >= FURNITURE[kind].limit) return failure(FailureReason.LIMIT_REACHED);
  const lastId = home.lastId + 1;
  const storage = createInventory(FURNITURE[kind].storageSlots);
  const piece = { furnitureId: `f${lastId}`, kind, column, row, facing, storage };
  const check = checkPiece(home, piece, playerTiles);
  if (!check.ok) return check;
  const removal = takeFromBag(inventory, kind, slotIndex);
  if (!removal.ok) return removal;
  const next = { ...home, lastId, furniture: [...home.furniture, piece] };
  return { ok: true, piece, state: { ...state, inventory: removal.inventory, home: next } };
};

export const checkLifting = ({ home }, furnitureId) => {
  const piece = findPiece(home, furnitureId);
  if (piece === null) return failure(FailureReason.NOT_USABLE);
  return listThingsOn(home, piece).length > 0 ? failure(FailureReason.THINGS_ON_TOP) : { ok: true, piece };
};

export const movePiece = (state, { furnitureId, column, row, facing, playerTiles }) => {
  const lifting = checkLifting(state, furnitureId);
  if (!lifting.ok) return lifting;
  const piece = { ...lifting.piece, column, row, facing };
  const check = checkPiece(state.home, piece, playerTiles);
  if (!check.ok) return check;
  const home = updatePiece(state.home, furnitureId, { column, row, facing });
  return { ok: true, piece, state: { ...state, home } };
};

const findKeepingReason = (home, piece) => {
  if (isTreasured(piece)) return FailureReason.TREASURED;
  if (piece.storage.some((slot) => slot !== null)) return FailureReason.NOT_EMPTY;
  const isOnlyBed = FURNITURE[piece.kind].use === Use.SLEEP && countKind(home, piece.kind) === 1;
  return isOnlyBed ? FailureReason.ONLY_BED : null;
};

export const checkStowing = (state, furnitureId) => {
  const lifting = checkLifting(state, furnitureId);
  if (!lifting.ok) return lifting;
  const reason = findKeepingReason(state.home, lifting.piece);
  return reason === null ? lifting : failure(reason);
};

export const stowPiece = (state, furnitureId) => {
  const check = checkStowing(state, furnitureId);
  if (!check.ok) return check;
  const { piece } = check;
  const addition = pickUp(state, [{ itemId: piece.kind, quantity: 1 }]);
  if (!addition.ok) return addition;
  const furniture = state.home.furniture.filter((other) => other !== piece);
  const home = { ...state.home, furniture };
  return { ok: true, piece, state: { ...state, inventory: addition.inventory, home } };
};
