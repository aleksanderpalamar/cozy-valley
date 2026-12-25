import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { ITEM_WEIGHTS } from '../src/domain/itemWeights.js';
import { ItemId } from '../src/domain/items.js';
import {
  LoadLevel,
  capacityOf,
  describeLoad,
  loadStrainOf,
  pickUp,
  weighSlots,
  weighStack,
} from '../src/domain/load.js';
import { BAG_CAPACITIES } from '../src/domain/loadConfig.js';
import { RECIPES } from '../src/domain/recipes.js';

const stack = (itemId, quantity) => ({ itemId, quantity });
const carrying = (...stacks) => ({ ...createGameState(), inventory: createInventory(24, stacks) });
const weightOf = ({ itemId, quantity }) => ITEM_WEIGHTS[itemId] * quantity;
const planksFor = (grams) => Math.floor(grams / ITEM_WEIGHTS[ItemId.PLANK]);

test('todo item tem peso em gramas inteiros', () => {
  assert.deepEqual(Object.keys(ITEM_WEIGHTS).sort(), Object.values(ItemId).sort());
  Object.entries(ITEM_WEIGHTS).forEach(([itemId, grams]) =>
    assert.ok(Number.isInteger(grams) && grams > 0, itemId),
  );
});

test('o peso é a soma das pilhas, com a barra rápida contada uma vez só', () => {
  const { inventory } = carrying(stack(ItemId.STONE, 3), null, stack(ItemId.WOOD, 2));
  assert.equal(weighStack(stack(ItemId.STONE, 3)), 3 * ITEM_WEIGHTS[ItemId.STONE]);
  assert.equal(weighStack(null), 0);
  assert.equal(
    weighSlots(inventory),
    3 * ITEM_WEIGHTS[ItemId.STONE] + 2 * ITEM_WEIGHTS[ItemId.WOOD],
  );
  const moved = [...inventory.slice(12), ...inventory.slice(0, 12)];
  assert.equal(weighSlots(moved), weighSlots(inventory));
});

test('dá para carregar até o limite exato, e nem um item a mais', () => {
  const state = carrying();
  const feed = capacityOf(state) / ITEM_WEIGHTS[ItemId.STONE];
  const full = pickUp(state, [stack(ItemId.STONE, feed)]);
  assert.equal(full.ok, true);
  assert.equal(weighSlots(full.inventory), capacityOf(state));
  assert.deepEqual(pickUp({ ...state, inventory: full.inventory }, [stack(ItemId.FIBER, 1)]), {
    ok: false,
    reason: FailureReason.TOO_HEAVY,
  });
});

test('quem já passou do limite ainda pode trocar por algo mais leve', () => {
  const state = carrying(stack(ItemId.WOOD, 99));
  assert.ok(weighSlots(state.inventory) > capacityOf(state));
  assert.equal(pickUp(state, [stack(ItemId.FIBER, 1)]).ok, false);
  const lighter = createInventory(24, [stack(ItemId.WOOD, 98)]);
  const swapped = pickUp(state, [stack(ItemId.PLANK, 2)], lighter);
  assert.equal(swapped.ok, true);
  assert.equal(countItem(swapped.inventory, ItemId.PLANK), 2);
});

test('a falta de espaço continua sendo avisada como falta de espaço', () => {
  const state = { ...carrying(), inventory: [stack(ItemId.STICK, 1)] };
  assert.equal(pickUp(state, [stack(ItemId.FIBER, 1)]).reason, FailureReason.INVENTORY_FULL);
});

test('fabricar nunca deixa a mochila mais pesada', () => {
  Object.entries(RECIPES).forEach(([recipeId, { ingredients, product }]) => {
    const spent = ingredients.reduce((total, item) => total + weightOf(item), 0);
    assert.ok(weightOf(product) <= spent, recipeId);
  });
});

test('a carga vai de leve a acima do limite, e o esforço cresce aos poucos', () => {
  const [capacity] = BAG_CAPACITIES;
  const at = (ratio) => carrying(stack(ItemId.PLANK, planksFor(capacity * ratio)));
  const levelOf = (state) => describeLoad(state.inventory, capacityOf(state)).level;
  assert.equal(levelOf(at(0.3)), LoadLevel.LIGHT);
  assert.equal(levelOf(at(0.75)), LoadLevel.HEAVY);
  assert.equal(levelOf(at(0.99)), LoadLevel.FULL);
  assert.equal(levelOf(at(1.1)), LoadLevel.OVER);
  assert.equal(loadStrainOf(at(0.3)), 1);
  assert.ok(loadStrainOf(at(0.75)) > 1);
  assert.ok(loadStrainOf(at(0.99)) > loadStrainOf(at(0.75)));
});
