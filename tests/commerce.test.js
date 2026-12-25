import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCalendar } from '../src/domain/time/calendar.js';
import { buyItem, createEconomy, sellItem } from '../src/domain/commerce.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { MAX_STACK, countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';

const economy = { balance: 20, buyPrices: { [ItemId.RADISH_SEEDS]: 6 }, sellPrices: { [ItemId.RADISH]: 12 } };
const stateWith = (items = [], overrides = {}) => ({
  economy: { ...economy, ...overrides },
  inventory: createInventory(2, items),
  clock: { day: 1, minutes: 600 },
  calendar: createCalendar(),
});

test('comprar desconta o preço e entrega o item', () => {
  const before = stateWith();
  const result = buyItem(before, ItemId.RADISH_SEEDS);

  assert.equal(result.ok, true);
  assert.equal(result.price, 6);
  assert.equal(result.state.economy.balance, 14);
  assert.equal(countItem(result.state.inventory, ItemId.RADISH_SEEDS), 1);
  assert.equal(before.economy.balance, 20);
});

test('comprar com o saldo exato zera a carteira', () => {
  assert.equal(buyItem(stateWith([], { balance: 6 }), ItemId.RADISH_SEEDS).state.economy.balance, 0);
});

test('vender retira o item e soma o preço', () => {
  const result = sellItem(stateWith([{ itemId: ItemId.RADISH, quantity: 2 }]), ItemId.RADISH);

  assert.equal(result.price, 12);
  assert.equal(result.state.economy.balance, 32);
  assert.equal(countItem(result.state.inventory, ItemId.RADISH), 1);
});

test('transações inválidas são recusadas', () => {
  const full = stateWith([
    { itemId: ItemId.TURNIP, quantity: MAX_STACK },
    { itemId: ItemId.HOE, quantity: 1 },
  ]);
  const hoeOwner = stateWith([{ itemId: ItemId.HOE, quantity: 1 }]);

  assert.deepEqual(
    [
      buyItem(stateWith([], { balance: 5 }), ItemId.RADISH_SEEDS),
      buyItem(stateWith(), ItemId.HOE),
      buyItem(full, ItemId.RADISH_SEEDS),
      sellItem(stateWith(), ItemId.RADISH),
      sellItem(hoeOwner, ItemId.HOE),
    ],
    [
      FailureReason.NOT_ENOUGH_COINS,
      FailureReason.NOT_FOR_SALE,
      FailureReason.INVENTORY_FULL,
      FailureReason.NOT_ENOUGH_ITEMS,
      FailureReason.NOT_BOUGHT_HERE,
    ].map((reason) => ({ ok: false, reason })),
  );
});

test('toda semente à venda rende mais do que custa', () => {
  const { buyPrices, sellPrices } = createEconomy();

  assert.ok(sellPrices[ItemId.RADISH] > buyPrices[ItemId.RADISH_SEEDS]);
  assert.ok(sellPrices[ItemId.TURNIP] > buyPrices[ItemId.TURNIP_SEEDS]);
  assert.ok(sellPrices[ItemId.PUMPKIN] > buyPrices[ItemId.PUMPKIN_SEEDS]);
});
