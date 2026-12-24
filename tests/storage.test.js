import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { moveStack, swapSlots } from '../src/domain/storage.js';

const stack = (itemId, quantity) => ({ itemId, quantity });

test('trocar espaços move, troca ou junta pilhas sem perder itens', () => {
  const bag = [stack(ItemId.WOOD, 60), null, stack(ItemId.WOOD, 50), stack(ItemId.STONE, 2)];
  assert.deepEqual(swapSlots(bag, 0, 1).slice(0, 2), [null, stack(ItemId.WOOD, 60)]);
  assert.deepEqual(swapSlots(bag, 0, 3)[0], stack(ItemId.STONE, 2));
  assert.deepEqual(swapSlots(bag, 0, 2), [stack(ItemId.WOOD, 11), null, stack(ItemId.WOOD, 99), stack(ItemId.STONE, 2)]);
  assert.equal(swapSlots(bag, 0, 0), bag);
  assert.equal(swapSlots(bag, 0, 9), bag);
});

test('guardar leva a pilha inteira e o que não couber fica', () => {
  const from = [stack(ItemId.WOOD, 40)];
  const roomy = moveStack(from, createInventory(2), 0);
  assert.equal(countItem(roomy.to, ItemId.WOOD), 40);
  assert.deepEqual(roomy.from, [null]);

  const tight = moveStack(from, [stack(ItemId.WOOD, 90)], 0);
  assert.equal(countItem(tight.to, ItemId.WOOD), 99);
  assert.equal(countItem(tight.from, ItemId.WOOD), 31);
  assert.equal(moveStack(from, [stack(ItemId.STONE, 1)], 0).ok, false);
  assert.equal(moveStack([null], createInventory(1), 0).ok, false);
});
