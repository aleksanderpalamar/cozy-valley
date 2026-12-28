import { describePiece } from '../domain/home/homeMap.js';
import { STRUCTURES, StructureKind } from '../domain/structures.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { describeFurniture } from '../home/furnitureLook.js';
import { isStonework } from '../mining/art/stoneSheet.js';

const LONE_FENCE = 'fence-0';

const frameOf = (kind) =>
  kind === StructureKind.FENCE ? LONE_FENCE : `${STRUCTURES[kind].prop}-0`;

export const lookOfStructure = ({ kind, column, row }, attire) => ({
  textureKey: isStonework({ type: STRUCTURES[kind].prop }) ? attire.stonework : attire.props,
  frame: frameOf(kind),
  x: (column + STRUCTURES[kind].width / 2) * TILE_SIZE,
  y: (row + 1) * TILE_SIZE,
});

export const createPieceLook = (store) => (item, attire) => {
  const piece = { ...item, furnitureId: item.id };
  return describeFurniture(describePiece(store.state.home.furniture)(piece), attire.props);
};
