import { checkPiece } from '../domain/home/checkPiece.js';
import { checkLifting, checkStowing, findPieceAt, movePiece, placePiece, stowPiece } from '../domain/home/arrange.js';
import { FURNITURE, Layer, footprintOf, nextFacing, sizeOf } from '../domain/home/furniture.js';
import { homeShellOf } from '../domain/home/homeMap.js';
import { findPiece } from '../domain/home/pieces.js';
import { countItem } from '../domain/inventory.js';
import { Terrain } from '../domain/terrain.js';
import { nameFurniture } from '../home/furnitureNames.js';

const SAME_AROUND = 'É igual de todos os lados.';
const TURN_NOTES = Object.freeze({ [Layer.WALL]: 'Na parede, fica sempre de frente.' });
const EDITABLE = Object.freeze([Terrain.FLOOR, Terrain.WALL_BASE]);

const toItem = ({ furnitureId, kind, column, row, facing }) => ({ id: furnitureId, kind, column, row, facing });

const toPiece = ({ id, ...place }) => ({ ...place, furnitureId: id });

const measureRoom = ({ terrain }) => {
  const tiles = terrain.flatMap((cells, row) =>
    cells.flatMap((cell, column) => (EDITABLE.includes(cell) ? [{ column, row }] : [])),
  );
  const columns = tiles.map(({ column }) => column);
  const rows = tiles.map(({ row }) => row);
  return {
    left: Math.min(...columns),
    right: Math.max(...columns),
    top: Math.min(...rows),
    bottom: Math.max(...rows),
  };
};

export const createFurnitureRoom = ({ store, player }) => {
  const home = () => store.state.home;

  return {
    title: 'Mover móveis',
    isIndoors: true,
    get area() {
      return measureRoom(homeShellOf(home()));
    },
    isEditable: ({ column, row }) => EDITABLE.includes(homeShellOf(home()).terrain[row]?.[column]),
    createItem: ({ kind, slotIndex = null }) => ({
      id: null,
      kind,
      slotIndex,
      column: 0,
      row: 0,
      facing: FURNITURE[kind].turns[0],
    }),
    findItem(id) {
      const piece = findPiece(home(), id);
      return piece && toItem(piece);
    },
    findAt(tile) {
      const piece = findPieceAt(home(), tile);
      return piece && toItem(piece);
    },
    isTaken: (room, tile) =>
      room.terrain[tile.row][tile.column] === Terrain.FLOOR
        ? room.solid[tile.row][tile.column]
        : findPieceAt(home(), tile) !== null,
    sizeOf,
    tilesOf: footprintOf,
    doorstepsOf: () => [],
    nameOf: nameFurniture,
    costOf: () => null,
    checkLifting: ({ id }) => checkLifting(store.state, id),
    check: (item) => checkPiece(home(), toPiece(item), player.tiles),
    settle(item) {
      const place = { ...toPiece(item), playerTiles: player.tiles };
      return item.id === null ? placePiece(store.state, place) : movePiece(store.state, place);
    },
    canRepeat: ({ id, kind }) => id === null && countItem(store.state.inventory, kind) > 0,
    canTurn: ({ kind }) => FURNITURE[kind].turns.length > 1,
    turnNote: ({ kind }) => TURN_NOTES[FURNITURE[kind].layer] ?? SAME_AROUND,
    turn: (item) => ({ ...item, facing: nextFacing(item) }),
    canStow: ({ id }) => id !== null,
    checkStowing: ({ id }) => checkStowing(store.state, id),
    stow: ({ id }) => stowPiece(store.state, id),
  };
};
