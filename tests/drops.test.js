import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DROP_LASTS, advanceDrops, dropSlots, listDrops, takeDrop } from '../src/domain/drops.js';
import { DropRoom, findDropPlaces } from '../src/domain/dropPlaces.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItem, countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { FEET_CENTER_OFFSET_Y, toPixels } from '../src/domain/location.js';
import { RegionId } from '../src/domain/regions.js';
import { SHELF_HOURS } from '../src/domain/shelfLife.js';
import { AirSource } from '../src/domain/sea/seaState.js';
import { GAME_HOUR } from '../src/domain/time/timeConfig.js';
import { passTime } from '../src/domain/time/passTime.js';
import { describeTake, labelDrop } from '../src/drops/describeTake.js';
import { describeTouchActions } from '../src/input/touchActions.js';
import { describeInteraction } from '../src/world/describeInteraction.js';
import { carrying, fullDiver, placedAt } from './support/seaScenario.js';

const PLACES = Object.freeze([{ x: 100, y: 100 }, { x: 112, y: 100 }]);
const location = { regionId: RegionId.FARM, column: 5, row: 5, facing: 'down' };
const holding = (itemId, quantity, age) => {
  const state = { ...createGameState(), location };
  return { ...state, inventory: addItem(state.inventory, itemId, quantity, age).inventory };
};
const slotOf = ({ inventory }, itemId) => inventory.findIndex((slot) => slot?.itemId === itemId);
const drop = (state, itemId, quantity, places = PLACES) =>
  dropSlots(state, [{ index: slotOf(state, itemId), quantity }], places);

test('soltar uma unidade tira só ela da pilha e a deixa no chão da região', () => {
  const { ok, state, dropped } = drop(holding(ItemId.SPOILED_FOOD, 5), ItemId.SPOILED_FOOD, 1);
  assert.equal(ok, true);
  assert.equal(countItem(state.inventory, ItemId.SPOILED_FOOD), 4);
  assert.deepEqual(dropped, [{ itemId: ItemId.SPOILED_FOOD, quantity: 1 }]);
  const [fallen] = listDrops(state, { regionId: RegionId.FARM });
  assert.deepEqual([fallen.x, fallen.y, fallen.remainingMs], [100, 100, DROP_LASTS]);
  assert.deepEqual(listDrops(state, { regionId: RegionId.VILLAGE }), []);
});

test('vários espaços caem de uma vez, cada um no seu lugar', () => {
  const before = holding(ItemId.SPOILED_FOOD, 5);
  const seeds = slotOf(before, ItemId.TURNIP_SEEDS);
  const picks = [{ index: slotOf(before, ItemId.SPOILED_FOOD), quantity: 5 }, { index: seeds, quantity: 15 }];
  const { state } = dropSlots(before, picks, PLACES);
  assert.equal(countItem(state.inventory, ItemId.SPOILED_FOOD), 0);
  assert.equal(countItem(state.inventory, ItemId.TURNIP_SEEDS), 0);
  assert.deepEqual(state.drops.map(({ x }) => x), [100, 112]);
  assert.equal(new Set(state.drops.map(({ dropId }) => dropId)).size, 2);
});

test('pegar de volta devolve a ferramenta com o mesmo desgaste e o mesmo número', () => {
  const before = holding(ItemId.TURNIP, 1);
  const index = slotOf(before, ItemId.HOE);
  const inventory = before.inventory.with(index, { ...before.inventory[index], durability: 7 });
  const { state } = drop({ ...before, inventory }, ItemId.HOE, 1);
  const taken = takeDrop(state, state.drops[0].dropId);
  assert.equal(taken.ok, true);
  assert.deepEqual(taken.state.drops, []);
  assert.deepEqual(taken.state.inventory, inventory);
});

test('sem espaço na mochila, o que não couber continua no chão', () => {
  const { state } = drop(holding(ItemId.TURNIP, 9), ItemId.TURNIP, 9);
  const rock = { itemId: ItemId.PUMPKIN_SEEDS, quantity: 1 };
  const full = { ...state, inventory: state.inventory.map(() => rock) };
  assert.equal(takeDrop(full, state.drops[0].dropId).reason, FailureReason.INVENTORY_FULL);
  const almost = { ...state, inventory: full.inventory.with(0, { itemId: ItemId.TURNIP, quantity: 95 }) };
  const taken = takeDrop(almost, state.drops[0].dropId);
  assert.deepEqual([taken.moved, taken.left], [4, 5]);
  assert.equal(taken.state.drops[0].slot.quantity, 5);
  assert.equal(takeDrop(state, 'd99').reason, FailureReason.NOTHING_HERE);
});

test('o item some três minutos depois', () => {
  const { state } = drop(holding(ItemId.TURNIP, 1), ItemId.TURNIP, 1);
  assert.equal(DROP_LASTS, 3 * GAME_HOUR);
  assert.equal(passTime(state, DROP_LASTS - 1).drops.length, 1);
  assert.deepEqual(passTime(state, DROP_LASTS).drops, []);
  const none = [];
  assert.equal(advanceDrops(none, 10), none);
});

test('comida no chão continua envelhecendo', () => {
  const age = SHELF_HOURS[ItemId.STRAWBERRY] - 1;
  const { state } = drop(holding(ItemId.STRAWBERRY, 2, age), ItemId.STRAWBERRY, 2);
  assert.deepEqual(passTime(state, GAME_HOUR).drops[0].slot, { itemId: ItemId.SPOILED_FOOD, quantity: 2 });
});

test('o badalo não sai da mochila, e o resto da escolha cai normalmente', () => {
  const before = holding(ItemId.BELL_TONGUE, 1);
  const alone = drop(before, ItemId.BELL_TONGUE, 1);
  assert.deepEqual([alone.ok, alone.reason], [false, FailureReason.ONE_OF_A_KIND]);
  const picks = [ItemId.BELL_TONGUE, ItemId.HOE].map((itemId) => ({ index: slotOf(before, itemId), quantity: 1 }));
  const mixed = dropSlots(before, picks, PLACES);
  assert.equal(mixed.isPartial, true);
  assert.equal(countItem(mixed.state.inventory, ItemId.BELL_TONGUE), 1);
  assert.deepEqual(mixed.dropped, [{ itemId: ItemId.HOE, quantity: 1 }]);
});

test('soltar um espaço vazio não muda nada', () => {
  const state = holding(ItemId.TURNIP, 1);
  assert.equal(dropSlots(state, [{ index: 23, quantity: 1 }], PLACES).reason, FailureReason.NOT_ENOUGH_ITEMS);
});

test('soltar o cilindro no fundo volta para o fôlego, e pegar de volta liga o cilindro', () => {
  const diver = placedAt(fullDiver(), RegionId.SEA_BLUE, 30, 14, { source: AirSource.TANK });
  const { state } = drop(diver, ItemId.AIR_TANK, 1);
  assert.equal(state.sea.source, AirSource.BREATH);
  assert.equal(takeDrop(state, state.drops[0].dropId).state.sea.source, AirSource.TANK);
  const ashore = { ...carrying(diver), location };
  assert.equal(drop(ashore, ItemId.AIR_TANK, 1).state.sea, ashore.sea);
});

const openFloor = (columns, rows, isSolid = () => false) => ({
  solid: Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (_, column) => isSolid(column, row))),
});

test('os itens caem à frente dos pés, separados e em chão livre alcançável', () => {
  const map = openFloor(12, 12, (column) => column === 7);
  const here = { ...location, facing: 'right' };
  const feet = toPixels(here);
  const places = findDropPlaces(map, here, [], 12);
  assert.equal(places.length, 12);
  assert.ok(places.every(({ x }) => Math.floor(x / 16) < 7));
  assert.ok(Math.hypot(places[0].x - feet.x, places[0].y - feet.y - FEET_CENTER_OFFSET_Y) <= 18);
  assert.equal(new Set(places.map(({ x, y }) => `${x},${y}`)).size, 12);
  assert.ok(places.every(({ x, y }) => Math.hypot(x - feet.x, y - feet.y - FEET_CENTER_OFFSET_Y) >= 10));
  const [next] = findDropPlaces(map, here, places, 1);
  assert.ok(places.every(({ x, y }) => Math.hypot(x - next.x, y - next.y) >= 10));
});

test('no barco, os itens caem na água ao lado do casco', () => {
  const here = { ...location, column: 10, row: 10, facing: 'right' };
  const feet = toPixels(here);
  const places = findDropPlaces(openFloor(24, 24), here, [], 24, DropRoom.ABOARD);
  assert.ok(places.every(({ x, y }) => Math.hypot(x - feet.x, y - feet.y - FEET_CENTER_OFFSET_Y) >= 35));
  assert.equal(new Set(places.map(({ x, y }) => `${x},${y}`)).size, 24);
});

test('sem chão livre, o item fica nos pés', () => {
  const places = findDropPlaces(openFloor(12, 12, () => true), location, [], 2);
  const feet = toPixels(location);
  assert.deepEqual(places, Array(2).fill({ x: feet.x, y: feet.y + FEET_CENTER_OFFSET_Y }));
});

test('de perto, a ação é pegar o item do chão, também no toque', () => {
  const label = labelDrop({ itemId: ItemId.SPOILED_FOOD, quantity: 4 });
  const place = { dropId: 'd1', itemId: ItemId.SPOILED_FOOD, label, x: 100, y: 100 };
  const near = (x) => resolveInteraction({ x, y: 100 }, { drops: [place] });
  assert.equal(near(140), null);
  assert.equal(near(112).kind, InteractionKind.DROP);
  assert.equal(describeInteraction(near(112)), 'Pegar: Comida estragada (4)');
  const { primary } = describeTouchActions({ fishingPhase: null, isEditing: false, interaction: near(112), itemId: null });
  assert.deepEqual([primary.label, primary.itemId], ['Pegar', ItemId.SPOILED_FOOD]);
  assert.equal(describeTake({ itemId: ItemId.WOOD, moved: 2, left: 0 }), '+2 Madeira');
  assert.match(describeTake({ itemId: ItemId.WOOD, moved: 2, left: 3 }), /não coube/);
});
