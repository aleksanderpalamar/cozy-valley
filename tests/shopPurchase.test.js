import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { ConversationAction } from '../src/domain/conversationOptions.js';
import { StructureKind } from '../src/domain/structures.js';
import { createGameStore } from '../src/gameStore.js';
import { createShopConversation } from '../src/village/shopConversation.js';
import { shedAt, withBuildings } from './support/homesteadScenario.js';

const openShop = (balance, details = {}) => {
  const state = { ...createGameState(), ...details };
  const store = createGameStore({ ...state, economy: { ...state.economy, balance } });
  let panel = null;
  const shop = createShopConversation({
    store,
    showNode: (node, extras = {}) => {
      panel = { selected: 0, isError: false, ...node, ...extras };
    },
  });
  const pick = (pattern) =>
    shop.perform(panel.options.find(({ label }) => pattern.test(label)).action);
  shop.open();
  return { store, pick, panel: () => panel };
};

const labels = ({ options }) => options.map(({ label }) => label);

test('escolher um produto só pergunta: mostra o preço, Comprar e Cancelar', () => {
  const { store, pick, panel } = openShop(100);
  const before = store.state;
  pick(/^Sementes de nabo/);
  assert.equal(store.state, before);
  assert.deepEqual(labels(panel()), ['Comprar', 'Cancelar']);
  assert.match(panel().text, /Sementes de nabo custa 10 moedas, e você tem 100/);
  assert.equal(panel().options[0].price, 10);
});

test('Comprar cobra uma vez e volta à loja no mesmo produto', () => {
  const { store, pick, panel } = openShop(100);
  const seeds = countItem(store.state.inventory, ItemId.TURNIP_SEEDS);
  pick(/^Sementes de nabo/);
  pick(/^Comprar$/);
  assert.equal(countItem(store.state.inventory, ItemId.TURNIP_SEEDS), seeds + 1);
  assert.equal(store.state.economy.balance, 90);
  assert.match(panel().text, /Comprado: Sementes de nabo/);
  assert.equal(panel().options[panel().selected].itemId, ItemId.TURNIP_SEEDS);
});

test('Cancelar volta à loja sem cobrar nem entregar nada', () => {
  const { store, pick, panel } = openShop(100);
  const before = store.state;
  pick(/^Sementes de abóbora/);
  pick(/^Cancelar$/);
  assert.equal(store.state, before);
  assert.equal(panel().isError, false);
  assert.equal(panel().options[panel().selected].itemId, ItemId.PUMPKIN_SEEDS);
});

test('sem moedas suficientes, a loja avisa e não chega a perguntar', () => {
  const { store, pick, panel } = openShop(9);
  const before = store.state;
  pick(/^Sementes de nabo/);
  assert.equal(store.state, before);
  assert.equal(panel().isError, true);
  assert.equal(panel().text, 'Você não possui dinheiro suficiente. Falta 1 moeda.');
  assert.ok(!labels(panel()).includes('Cancelar'));
});

test('os animais também pedem confirmação', () => {
  const { store, pick, panel } = openShop(1000, withBuildings([{ ...shedAt(10, 10), kind: StructureKind.COOP }]));
  const index = panel().options.findIndex(({ action }) => action.type === ConversationAction.ADOPT);
  const { label } = panel().options[index];
  pick(new RegExp(`^${label}$`));
  assert.deepEqual(labels(panel()), ['Comprar', 'Cancelar']);
  assert.equal(store.state.homestead.animals.length, 0);
  pick(/^Comprar$/);
  assert.equal(store.state.homestead.animals.length, 1);
});
