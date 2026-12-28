import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buyItem } from '../src/domain/commerce.js';
import { UseKind, consumeAt, describeUse } from '../src/domain/consume.js';
import { craft } from '../src/domain/crafting.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FOODS } from '../src/domain/foods.js';
import { createGameState } from '../src/domain/gameState.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { ITEM_WEIGHTS } from '../src/domain/itemWeights.js';
import { capacityOf, weighSlots } from '../src/domain/load.js';
import { RECIPES, RecipeId } from '../src/domain/recipes.js';
import { moveStack, swapSlots } from '../src/domain/storage.js';
import { CONTAINERS, waterIn } from '../src/domain/waterContainers.js';
import { drinkFrom, fillContainer } from '../src/domain/waterActions.js';
import { WATER_SOURCES, WaterSourceId } from '../src/domain/waterSources.js';

const { CANTEEN, TURNIP, BREAD } = ItemId;
const { capacity, servingWeight } = CONTAINERS[CANTEEN];
const canteen = (water) => ({ itemId: CANTEEN, quantity: 1, water });
const stack = (itemId, quantity) => ({ itemId, quantity });
const carrying = (items, changes = {}) => ({
  ...createGameState(),
  inventory: createInventory(24, items),
  needs: { satiety: 30, hydration: 30 },
  stamina: 40,
  ...changes,
});
const full = { needs: { satiety: 100, hydration: 100 }, stamina: 100 };

test('cada alimento tem valores próprios, e nenhum deles tira nada', () => {
  Object.entries(FOODS).forEach(([itemId, { satiety, hydration, stamina }]) => {
    assert.ok(satiety > 0, itemId);
    assert.ok(hydration >= 0 && stamina > 0, itemId);
  });
});

test('comer consome uma unidade e recupera o que o alimento oferece', () => {
  const state = carrying([stack(TURNIP, 3)]);
  const result = consumeAt(state, 0);
  assert.equal(result.ok, true);
  assert.equal(countItem(result.state.inventory, TURNIP), 2);
  assert.deepEqual(result.gains, FOODS[TURNIP]);
  assert.equal(result.state.needs.satiety, 30 + FOODS[TURNIP].satiety);
  assert.equal(state.inventory[0].quantity, 3);
});

test('a última unidade some do espaço, e o vazio não alimenta', () => {
  const { state } = consumeAt(carrying([stack(TURNIP, 1)]), 0);
  assert.equal(state.inventory[0], null);
  assert.equal(consumeAt(state, 0).ok, false);
  assert.equal(consumeAt(carrying([stack(ItemId.STONE, 1)]), 0).reason, FailureReason.NOT_USABLE);
});

test('satisfeita, ela guarda a comida em vez de desperdiçar', () => {
  const state = carrying([stack(ItemId.PUMPKIN, 1)], full);
  assert.equal(consumeAt(state, 0).reason, FailureReason.NOT_HUNGRY);
  const almost = { ...state, needs: { satiety: 98, hydration: 99 } };
  assert.equal(consumeAt(almost, 0).reason, FailureReason.NOT_HUNGRY);
  assert.equal(consumeAt({ ...state, stamina: 50 }, 0).ok, true);
  assert.deepEqual(describeUse(state, 0), { kind: UseKind.EAT, gains: null, isRaw: true });
  assert.equal(describeUse(state, 5), null);
});

test('a mochila mostra só o que será recuperado de verdade', () => {
  const state = carrying([stack(ItemId.PUMPKIN, 1)], { needs: { satiety: 90, hydration: 100 } });
  const { gains } = describeUse(state, 0);
  assert.equal(gains.satiety, 10);
  assert.equal(gains.hydration, 0);
});

test('beber na fonte hidrata sem gastar nada, até matar a sede', () => {
  const state = carrying([]);
  Object.values(WaterSourceId).forEach((sourceId) => {
    const result = drinkFrom(state, sourceId);
    assert.equal(result.gains.hydration, WATER_SOURCES[sourceId].drink.hydration);
    assert.equal(result.state.inventory, state.inventory);
  });
  assert.equal(
    drinkFrom({ ...state, ...full }, WaterSourceId.WELL).reason,
    FailureReason.NOT_THIRSTY,
  );
});

test('o cantil enche, pesa mais, e cada gole gasta uma porção', () => {
  const start = carrying([canteen(0)]);
  const filled = fillContainer(start);
  assert.equal(filled.amount, capacity);
  assert.equal(waterIn(filled.state.inventory[0]), capacity);
  assert.equal(
    weighSlots(filled.state.inventory),
    ITEM_WEIGHTS[CANTEEN] + capacity * servingWeight,
  );
  assert.equal(fillContainer(filled.state).reason, FailureReason.CONTAINER_FULL);

  const sip = consumeAt(filled.state, 0);
  assert.equal(waterIn(sip.state.inventory[0]), capacity - 1);
  assert.equal(countItem(sip.state.inventory, CANTEEN), 1);
  assert.equal(sip.gains.hydration, CONTAINERS[CANTEEN].serving.hydration);
  assert.equal(consumeAt(start, 0).reason, FailureReason.CONTAINER_EMPTY);
  assert.equal(
    consumeAt({ ...filled.state, ...full }, 0).reason,
    FailureReason.NOT_THIRSTY,
  );
});

test('sem cantil não dá para coletar, e a mochila cheia recebe só o que aguenta', () => {
  assert.equal(fillContainer(carrying([])).reason, FailureReason.NO_CONTAINER);
  const state = carrying([canteen(0)]);
  const heavy = { ...state, inventory: state.inventory.with(1, stack(ItemId.STONE, 59)) };
  assert.equal(capacityOf(heavy), 60_000);
  assert.equal(fillContainer(heavy).amount, 3);
  const packed = { ...heavy, inventory: heavy.inventory.with(1, stack(ItemId.STONE, 60)) };
  assert.equal(fillContainer(packed).reason, FailureReason.TOO_HEAVY);
});

test('o cantil escolhido na barra enche primeiro', () => {
  const state = carrying([canteen(1), canteen(2)], { selectedSlot: 1 });
  const { inventory } = fillContainer(state).state;
  assert.deepEqual(inventory.slice(0, 2).map(waterIn), [1, capacity]);
});

test('guardar, trocar e trazer cantis preserva a água de cada um', () => {
  const swapped = swapSlots([canteen(4), canteen(1)], 0, 1);
  assert.deepEqual(swapped.map(waterIn), [1, 4]);
  const chest = createInventory(3, [canteen(2)]);
  const stored = moveStack([canteen(4), null], chest, 0);
  assert.equal(stored.from[0], null);
  assert.deepEqual(stored.to.slice(0, 2).map(waterIn), [2, 4]);
  assert.equal(moveStack([canteen(4)], [canteen(1)], 0).reason, FailureReason.INVENTORY_FULL);
  const limit = ITEM_WEIGHTS[CANTEEN] + 3 * servingWeight;
  assert.equal(moveStack([canteen(4)], [null], 0, limit).reason, FailureReason.TOO_HEAVY);
  const eaten = consumeAt(carrying([canteen(3), stack(TURNIP, 2)]), 1);
  assert.equal(waterIn(eaten.state.inventory[0]), 3);
});

test('o cantil vem da loja ou das mãos, um de cada vez; o pão vem da loja', () => {
  const rich = carrying([], { economy: { ...createGameState().economy, balance: 500 } });
  const bought = buyItem(rich, CANTEEN);
  assert.equal(waterIn(bought.state.inventory[0]), 0);
  assert.equal(buyItem(bought.state, CANTEEN).reason, FailureReason.ALREADY_OWNED);
  const crafted = craft(carrying(RECIPES[RecipeId.CANTEEN].ingredients), RecipeId.CANTEEN);
  assert.equal(countItem(crafted.state.inventory, CANTEEN), 1);
  const withBread = buyItem(rich, BREAD).state;
  assert.equal(consumeAt(withBread, 0).ok, true);
  assert.equal(rich.economy.sellPrices[BREAD], undefined);
});
