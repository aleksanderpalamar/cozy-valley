import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { MAX_STACK, addItem, countItem, createInventory, removeItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';

const stack = (itemId, quantity) => ({ itemId, quantity });

test('cria o inventário com os itens iniciais e espaços vazios', () => {
  assert.deepEqual(createInventory(3, [stack(ItemId.HOE, 1)]), [stack(ItemId.HOE, 1), null, null]);
});

test('empilha itens iguais e usa o primeiro espaço vazio para itens novos', () => {
  const start = createInventory(3, [stack(ItemId.TURNIP, 2)]);
  const stacked = addItem(start, ItemId.TURNIP, 3);
  const added = addItem(stacked.inventory, ItemId.PUMPKIN, 1);

  assert.deepEqual(added, {
    ok: true,
    inventory: [stack(ItemId.TURNIP, 5), stack(ItemId.PUMPKIN, 1), null],
  });
  assert.deepEqual(start[0], stack(ItemId.TURNIP, 2));
});

test('divide o excedente em outra pilha', () => {
  const start = createInventory(2, [stack(ItemId.TURNIP, MAX_STACK - 1)]);

  assert.deepEqual(addItem(start, ItemId.TURNIP, 3).inventory, [
    stack(ItemId.TURNIP, MAX_STACK),
    stack(ItemId.TURNIP, 2),
  ]);
});

test('recusa a adição inteira quando não há espaço', () => {
  const start = createInventory(1, [stack(ItemId.TURNIP, MAX_STACK - 1)]);

  assert.deepEqual(addItem(start, ItemId.TURNIP, 2), {
    ok: false,
    reason: FailureReason.INVENTORY_FULL,
  });
  assert.equal(countItem(start, ItemId.TURNIP), MAX_STACK - 1);
});

test('remove a quantidade pedida e libera o espaço ao zerar', () => {
  const start = createInventory(2, [stack(ItemId.TURNIP_SEEDS, 2)]);
  const once = removeItem(start, ItemId.TURNIP_SEEDS, 1);

  assert.deepEqual(once.inventory, [stack(ItemId.TURNIP_SEEDS, 1), null]);
  assert.deepEqual(removeItem(once.inventory, ItemId.TURNIP_SEEDS, 1).inventory, [null, null]);
});

test('recusa remover mais do que existe ou quantidades inválidas', () => {
  const start = createInventory(2, [stack(ItemId.TURNIP_SEEDS, 1)]);

  assert.equal(removeItem(start, ItemId.TURNIP_SEEDS, 2).reason, FailureReason.NOT_ENOUGH_ITEMS);
  assert.equal(removeItem(start, ItemId.TURNIP_SEEDS, 0).reason, FailureReason.INVALID_QUANTITY);
  assert.equal(addItem(start, ItemId.TURNIP_SEEDS, 1.5).reason, FailureReason.INVALID_QUANTITY);
});
