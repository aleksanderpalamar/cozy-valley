import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findChest, updateChest } from '../src/domain/chests.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { checkPiece } from '../src/domain/home/checkPiece.js';
import { findPieceAt, movePiece, stowPiece } from '../src/domain/home/arrange.js';
import { makeFurniture } from '../src/domain/home/carpentry.js';
import { FURNITURE } from '../src/domain/home/furniture.js';
import { FurnitureKind } from '../src/domain/home/furnitureKinds.js';
import { HeirloomId } from '../src/domain/home/heirlooms.js';
import { homeMapOf } from '../src/domain/home/homeMap.js';
import { findLivingPoints } from '../src/domain/home/homePoints.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { PointId } from '../src/domain/pointIds.js';
import { put, withBag, withHome } from './support/homeScenario.js';

const { TABLE, CHAIR, CHEST, BED, RUG, STRAW_MAT, TABLE_LAMP, PAINTING, CLAY_JUG } = FurnitureKind;
const holding = (...kinds) => withBag(kinds.map((kind) => [kind, 1]));
const at = (furnitureId, column, row, facing = 'down') => ({ furnitureId, column, row, facing, playerTiles: [] });
const reasonAt = (kind, column, row, facing) => put(holding(kind), kind, column, row, facing).reason;

test('colocar um móvel gasta um da mochila e nada mais', () => {
  const state = holding(CHAIR);
  const { ok, state: next, piece } = put(state, CHAIR, 22, 16, 'left');
  assert.equal(ok, true);
  assert.equal(countItem(next.inventory, CHAIR), 0);
  assert.equal(piece.furnitureId, 'f1');
  assert.equal(homeMapOf(next.home).solid[16][22], true);
  assert.equal(put(next, CHAIR, 23, 16).ok, false);
});

test('cada lugar errado tem o seu motivo', () => {
  assert.equal(reasonAt(CHAIR, 5, 5), FailureReason.OUTSIDE_ROOM);
  assert.equal(reasonAt(TABLE, 29, 16), FailureReason.OUTSIDE_ROOM);
  assert.equal(reasonAt(CHAIR, 20, 11), FailureReason.OUTSIDE_ROOM);
  assert.equal(reasonAt(CHAIR, 18, 16), FailureReason.OCCUPIED);
  assert.equal(reasonAt(CHAIR, 22, 18), FailureReason.BLOCKS_ENTRANCE);
  assert.equal(reasonAt(PAINTING, 22, 14), FailureReason.NEEDS_WALL);
  assert.equal(reasonAt(PAINTING, 19, 10), FailureReason.OCCUPIED);
  assert.equal(reasonAt(PAINTING, 17, 10), FailureReason.RESERVED_WALL);
  assert.equal(reasonAt(TABLE_LAMP, 22, 14), FailureReason.NEEDS_TABLE);
  assert.equal(reasonAt(CHAIR, 16, 15), FailureReason.CUTS_ACCESS);
  assert.equal(reasonAt(TABLE, 22, 16, 'up'), FailureReason.NOT_USABLE);
  const onPlayer = checkPiece(holding(CHAIR).home, { kind: CHAIR, column: 22, row: 16, facing: 'down' }, [{ column: 22, row: 16 }]);
  assert.equal(onPlayer.reason, FailureReason.ON_PLAYER);
});

test('tapete convive com móvel, mas não com outro tapete', () => {
  assert.equal(put(holding(CHAIR), CHAIR, 21, 14).ok, true);
  assert.equal(reasonAt(STRAW_MAT, 21, 14), FailureReason.OCCUPIED);
  const matted = put(holding(STRAW_MAT), STRAW_MAT, 24, 16);
  assert.equal(matted.ok, true);
  assert.equal(homeMapOf(matted.state.home).solid[16][24], false);
});

test('o que está na mesa segura a mesa no lugar', () => {
  const { state } = put(holding(TABLE_LAMP, CLAY_JUG), TABLE_LAMP, 18, 16);
  assert.equal(put(state, CLAY_JUG, 18, 16).reason, FailureReason.OCCUPIED);
  assert.equal(put(state, CLAY_JUG, 19, 16).ok, true);
  assert.equal(movePiece(state, at('heirloom-table', 22, 16)).reason, FailureReason.THINGS_ON_TOP);
  assert.equal(stowPiece(state, 'heirloom-table').reason, FailureReason.THINGS_ON_TOP);
  assert.equal(findPieceAt(state.home, { column: 18, row: 16 }).kind, TABLE_LAMP);
  const lamp = homeMapOf(state.home).props.find(({ type }) => type === TABLE_LAMP);
  assert.ok(lamp.lift > 0);
});

test('mudar de lugar não cobra, não duplica e leva o baú com tudo dentro', () => {
  const placed = put(holding(CHEST), CHEST, 24, 11).state;
  const slots = createInventory(20, [{ itemId: ItemId.TURNIP, quantity: 4 }]);
  const full = updateChest(placed, 'f1', slots);
  const moved = movePiece(full, at('f1', 24, 16));
  assert.equal(moved.ok, true);
  assert.deepEqual(findChest(moved.state, 'f1').slots, slots);
  assert.equal(moved.state.inventory, full.inventory);
  assert.equal(moved.state.home.furniture.length, full.home.furniture.length);
  assert.equal(stowPiece(moved.state, 'f1').reason, FailureReason.NOT_EMPTY);
  assert.equal(findChest(moved.state, 'home').slots, full.homeChest);
});

test('guardar devolve o móvel à mochila, com o peso dele, e respeita os limites', () => {
  const state = withBag([]);
  const stowed = stowPiece(state, 'heirloom-chair');
  assert.equal(countItem(stowed.state.inventory, CHAIR), 1);
  assert.equal(stowPiece(stowed.state, 'heirloom-chair').reason, FailureReason.NOT_USABLE);
  const heavy = withBag([[ItemId.STONE, 60]]);
  assert.equal(stowPiece(heavy, 'heirloom-table').reason, FailureReason.TOO_HEAVY);
  Object.values(HeirloomId).forEach((id) =>
    assert.equal(stowPiece(state, id).reason, FailureReason.TREASURED),
  );
});

test('a casa nunca fica sem cama', () => {
  assert.equal(stowPiece(withBag([]), 'heirloom-bed').reason, FailureReason.ONLY_BED);
  const two = put(withHome(holding(BED), { level: 1 }), BED, 11, 15).state;
  assert.equal(stowPiece(two, 'heirloom-bed').ok, true);
});

test('as lembranças do avô acompanham a estante e a cômoda', () => {
  const { state } = movePiece(withBag([]), at(HeirloomId.DRESSER, 23, 16));
  const pointOf = (home, id) => findLivingPoints(home, 'home').find(({ pointId }) => pointId === id);
  assert.deepEqual([pointOf(state, PointId.HOME_DRESSER).column, pointOf(state, PointId.HOME_DRESSER).row], [23, 16]);
  assert.equal(pointOf(state, PointId.HOME_NOTEBOOK).column, 16);
});

test('fabricar pede estudo, martelo e material, e desgasta o martelo uma vez', () => {
  const costs = FURNITURE[CHAIR].materials.map(({ itemId, quantity }) => [itemId, quantity]);
  assert.equal(makeFurniture(withBag(costs), CHAIR).reason, FailureReason.NEEDS_HAMMER);
  assert.equal(makeFurniture(withBag([[ItemId.HAMMER, 1]]), CHAIR).reason, FailureReason.MISSING_INGREDIENTS);
  const ready = withBag([[ItemId.HAMMER, 1], ...costs]);
  const unread = { ...ready, library: { ...ready.library, lessons: [] } };
  assert.equal(makeFurniture(unread, CHAIR).reason, FailureReason.NEEDS_LESSON);
  assert.equal(makeFurniture(ready, 'stove').reason, FailureReason.NOT_USABLE);
  const { state } = makeFurniture(ready, CHAIR);
  assert.equal(countItem(state.inventory, CHAIR), 1);
  assert.equal(countItem(state.inventory, ItemId.PLANK), 0);
  assert.ok(state.stamina < ready.stamina);
  const wearOf = ({ inventory }) => inventory.find((slot) => slot?.itemId === ItemId.HAMMER).durability;
  assert.equal(wearOf(ready) - wearOf(state), 1);
});

test('tapete grande gira só se o modelo permite', () => {
  assert.equal(reasonAt(RUG, 20, 14, 'left'), FailureReason.NOT_USABLE);
});
