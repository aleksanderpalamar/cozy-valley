import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buyItem } from '../src/domain/commerce.js';
import { craft } from '../src/domain/crafting.js';
import { Condition, conditionOf, createTool, isTool, maxDurabilityOf } from '../src/domain/durability.js';
import { TOOL_DURABILITY } from '../src/domain/durabilityConfig.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { GATHERABLES } from '../src/domain/gathering.js';
import { addItem, addItems, countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { capacityOf, weighSlots } from '../src/domain/load.js';
import { passTime } from '../src/domain/time/passTime.js';
import { GAME_HOUR } from '../src/domain/time/timeConfig.js';
import { RECIPES } from '../src/domain/recipes.js';
import { restUntil } from '../src/domain/rest.js';
import { moveStack, swapSlots } from '../src/domain/storage.js';
import { WearEvent, wearTool } from '../src/domain/toolUse.js';
import { advanceClock } from '../src/domain/time/clock.js';

const TOOLS = Object.keys(TOOL_DURABILITY);
const toolsIn = ({ inventory }) => inventory.filter((slot) => slot && isTool(slot.itemId));
const withSupplies = (state = createGameState()) => ({
  ...state,
  inventory: addItems(state.inventory, [
    { itemId: ItemId.STICK, quantity: 30 },
    { itemId: ItemId.STONE, quantity: 20 },
    { itemId: ItemId.FIBER, quantity: 40 },
    { itemId: ItemId.ROPE, quantity: 4 },
  ]).inventory,
});
const withTool = (itemId, durability) => ({
  ...createGameState(),
  selectedSlot: 0,
  inventory: createInventory(24, [{ ...createTool(itemId), toolId: 't1', durability }]),
});

test('só as ferramentas têm durabilidade, inteira e positiva', () => {
  assert.deepEqual(
    [...TOOLS].sort(),
    [ItemId.HOE, ItemId.WATERING_CAN, ItemId.AXE, ItemId.PICKAXE, ItemId.HAMMER, ItemId.FISHING_ROD].sort(),
  );
  Object.values(TOOL_DURABILITY).forEach(({ max, wear }) => {
    assert.ok(Number.isInteger(max) && max > 0);
    assert.ok(Number.isInteger(wear) && wear > 0 && wear < max);
  });
  [ItemId.CANTEEN, ItemId.TURNIP, ItemId.WOOD, ItemId.TURNIP_SEEDS, null].forEach((itemId) =>
    assert.equal(isTool(itemId), false),
  );
  const { inventory } = addItem(createInventory(2), ItemId.WOOD, 3);
  assert.deepEqual(inventory[0], { itemId: ItemId.WOOD, quantity: 3 });
});

test('uma partida nova começa com ferramentas inteiras e cada uma com a sua identidade', () => {
  const tools = toolsIn(createGameState());
  assert.equal(tools.length, 2);
  tools.forEach((tool) => assert.equal(tool.durability, maxDurabilityOf(tool.itemId)));
  assert.equal(new Set(tools.map(({ toolId }) => toolId)).size, 2);
});

test('fabricar e comprar criam ferramentas novas, sem consertar a que já existe', () => {
  const crafted = craft(withSupplies(), 'axe').state;
  const index = crafted.inventory.findIndex((slot) => slot?.itemId === ItemId.AXE);
  const worn = wearTool(crafted, index).state;
  const twice = craft(worn, 'axe').state;
  const rich = { ...twice, economy: { ...twice.economy, balance: 500 } };
  const { state } = buyItem(rich, ItemId.AXE);
  const axes = state.inventory.filter((slot) => slot?.itemId === ItemId.AXE);
  const max = maxDurabilityOf(ItemId.AXE);
  assert.deepEqual(axes.map(({ durability }) => durability), [max - 1, max, max]);
  assert.equal(new Set(toolsIn(state).map(({ toolId }) => toolId)).size, 5);
  assert.ok(axes.every(({ quantity }) => quantity === 1));
});

test('gastar uma ferramenta não mexe na outra igual', () => {
  const state = craft(craft(withSupplies(), 'pickaxe').state, 'pickaxe').state;
  const [first, second] = state.inventory.flatMap((slot, index) =>
    slot?.itemId === ItemId.PICKAXE ? [index] : [],
  );
  const after = wearTool(wearTool(state, second).state, second).state;
  assert.equal(after.inventory[first], state.inventory[first]);
  assert.equal(after.inventory[second].durability, maxDurabilityOf(ItemId.PICKAXE) - 2);
  assert.equal(after.inventory[second].toolId, state.inventory[second].toolId);
});

test('no zero a ferramenta sai do inventário, a mão fica vazia e o peso cai', () => {
  TOOLS.forEach((itemId) => {
    const state = withTool(itemId, 1);
    const { state: after, wear } = wearTool(state, 0);
    assert.equal(wear.event, WearEvent.BROKEN);
    assert.equal(after.inventory[0], null);
    assert.equal(after.inventory.length, state.inventory.length);
    assert.equal(weighSlots(after.inventory), 0);
    assert.ok(capacityOf(after) > 0);
    assert.deepEqual(wearTool(after, 0), { state: after, wear: null });
  });
});

test('o aviso de desgaste vem uma vez só, ao cruzar o limite', () => {
  let state = withTool(ItemId.HOE, maxDurabilityOf(ItemId.HOE));
  const events = [];
  while (state.inventory[0]) {
    const result = wearTool(state, 0);
    assert.ok(Number.isInteger(result.wear.durability) && result.wear.durability >= 0);
    events.push(result.wear.event);
    state = result.state;
  }
  assert.equal(events.length, maxDurabilityOf(ItemId.HOE));
  assert.equal(events.filter((event) => event === WearEvent.LOW).length, 1);
  assert.equal(events.indexOf(WearEvent.LOW), Math.ceil(maxDurabilityOf(ItemId.HOE) * 0.85) - 1);
  assert.equal(events.at(-1), WearEvent.BROKEN);
});

test('o estado de conservação acompanha a durabilidade', () => {
  const max = maxDurabilityOf(ItemId.AXE);
  const at = (ratio) => conditionOf({ itemId: ItemId.AXE, durability: Math.ceil(max * ratio) });
  assert.deepEqual([at(1), at(0.6), at(0.4), at(0.1)], [Condition.GOOD, Condition.GOOD, Condition.WORN, Condition.LOW]);
});

test('o tempo, o sono e as estações não gastam nada guardado', () => {
  const state = createGameState();
  const later = passTime(state, 60 * 24 * GAME_HOUR);
  assert.deepEqual(later.inventory, state.inventory);
  const slept = restUntil(state, advanceClock(state.clock, 8 * GAME_HOUR));
  assert.deepEqual(slept.inventory, state.inventory);
});

test('trocar de lugar e guardar no baú preservam a identidade, sem juntar iguais', () => {
  const [first, second] = [
    { ...createTool(ItemId.AXE), toolId: 't1', durability: 3 },
    { ...createTool(ItemId.AXE), toolId: 't2', durability: 90 },
  ];
  assert.deepEqual(swapSlots([first, second], 0, 1), [second, first]);
  const stored = moveStack([first, null], [second, null], 0);
  assert.deepEqual([stored.from, stored.to], [[null, null], [second, first]]);
  const back = moveStack(stored.to, stored.from, 1);
  assert.deepEqual([back.from, back.to], [[second, null], [first, null]]);
  assert.equal(moveStack([first], [second], 0).reason, FailureReason.INVENTORY_FULL);
  assert.equal(moveStack([first], [null], 0, 10).reason, FailureReason.TOO_HEAVY);
});

test('sem moedas e sem ferramentas, a coleta à mão basta para fazer todas de novo', () => {
  const byHand = new Set(Object.values(GATHERABLES).map(({ itemId }) => itemId));
  const makers = new Map(Object.values(RECIPES).map((recipe) => [recipe.product.itemId, recipe]));
  const isReachable = (itemId) =>
    byHand.has(itemId) ||
    (makers.get(itemId)?.ingredients.every((item) => isReachable(item.itemId)) ?? false);
  TOOLS.forEach((itemId) => assert.ok(makers.has(itemId) && isReachable(itemId), itemId));

  const empty = { ...createGameState(), inventory: createInventory(24), economy: { ...createGameState().economy, balance: 0 } };
  TOOLS.forEach((itemId) => {
    const [recipeId] = Object.entries(RECIPES).find(([, { product }]) => product.itemId === itemId);
    const { ok, state } = craft(withSupplies(empty), recipeId);
    assert.equal(ok, true);
    assert.equal(countItem(state.inventory, itemId), 1);
  });
});

test('a loja também vende todas as ferramentas', () => {
  const { buyPrices } = createGameState().economy;
  TOOLS.forEach((itemId) => assert.ok(buyPrices[itemId] > 0, itemId));
});
