import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEconomy } from '../src/domain/commerce.js';
import { canMake, craft, describeIngredients } from '../src/domain/crafting.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { countItem, createInventory, removeItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { RECIPES, RecipeId } from '../src/domain/recipes.js';

const stacks = (...items) => items.map(([itemId, quantity]) => ({ itemId, quantity }));
const bag = (capacity, ...items) => ({ inventory: createInventory(capacity, stacks(...items)) });
const ingredientsOf = (recipeId, times = 1) =>
  RECIPES[recipeId].ingredients.map(({ itemId, quantity }) => [itemId, quantity * times]);

test('toda receita tem ingredientes, quantidades válidas e um produto conhecido', () => {
  const known = Object.values(ItemId);
  Object.values(RECIPES).forEach(({ ingredients, product }) => {
    assert.ok(ingredients.length > 0);
    [...ingredients, product].forEach(({ itemId, quantity }) => {
      assert.ok(known.includes(itemId));
      assert.ok(Number.isInteger(quantity) && quantity > 0);
    });
  });
  assert.deepEqual(Object.keys(RECIPES).sort(), Object.values(RecipeId).sort());
});

for (const recipeId of Object.values(RecipeId)) {
  test(`fabricar ${recipeId} consome exatamente os ingredientes e entrega o produto`, () => {
    const { ingredients, product } = RECIPES[recipeId];
    const state = bag(8, ...ingredientsOf(recipeId, 2));
    const result = craft(state, recipeId);
    assert.equal(result.ok, true);
    ingredients.forEach(({ itemId, quantity }) =>
      assert.equal(countItem(result.state.inventory, itemId), quantity),
    );
    assert.equal(countItem(result.state.inventory, product.itemId), product.quantity);
  });

  test(`sem ingredientes para ${recipeId}, nada muda`, () => {
    const complete = bag(8, ...ingredientsOf(recipeId));
    RECIPES[recipeId].ingredients.forEach(({ itemId }) => {
      const state = { inventory: removeItem(complete.inventory, itemId, 1).inventory };
      const before = structuredClone(state);
      assert.equal(craft(state, recipeId).reason, FailureReason.MISSING_INGREDIENTS);
      assert.equal(canMake(state, recipeId), false);
      assert.deepEqual(state, before);
    });
  });
}

test('a mochila cheia recusa a fabricação sem gastar nada', () => {
  const state = bag(1, [ItemId.WOOD, 99]);
  assert.equal(craft(state, RecipeId.PLANK).reason, FailureReason.INVENTORY_FULL);
  assert.equal(countItem(state.inventory, ItemId.WOOD), 99);
});

test('o espaço liberado pelos ingredientes conta para o produto', () => {
  const [ingredient] = RECIPES[RecipeId.PLANK].ingredients;
  const result = craft(bag(1, [ingredient.itemId, ingredient.quantity]), RecipeId.PLANK);
  assert.equal(result.ok, true);
  assert.equal(result.state.inventory[0].itemId, ItemId.PLANK);
});

test('o cantil que já está na mochila não é fabricado de novo', () => {
  const state = bag(8, [ItemId.CANTEEN, 1], ...ingredientsOf(RecipeId.CANTEEN));
  assert.equal(craft(state, RecipeId.CANTEEN).reason, FailureReason.ALREADY_OWNED);
});

test('receita desconhecida é recusada', () => {
  assert.equal(craft(bag(1), 'inventada').reason, FailureReason.UNKNOWN_RECIPE);
});

test('a lista mostra quanto o jogador tem e quanto precisa', () => {
  const [first] = RECIPES[RecipeId.AXE].ingredients;
  const [entry] = describeIngredients(bag(2, [first.itemId, 1]), RECIPES[RecipeId.AXE].ingredients);
  assert.deepEqual(entry, { itemId: first.itemId, owned: 1, required: first.quantity });
});

test('nenhuma receita transforma compras em dinheiro infinito', () => {
  const { buyPrices, sellPrices } = createEconomy();
  Object.values(RECIPES).forEach(({ ingredients, product }) => {
    const costs = ingredients.map(({ itemId, quantity }) => (buyPrices[itemId] ?? Infinity) * quantity);
    const cost = costs.reduce((total, value) => total + value, 0);
    assert.ok((sellPrices[product.itemId] ?? 0) * product.quantity <= cost, product.itemId);
  });
  Object.keys(buyPrices).forEach((itemId) =>
    assert.ok((sellPrices[itemId] ?? 0) < buyPrices[itemId], itemId),
  );
});
