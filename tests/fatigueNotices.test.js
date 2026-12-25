import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { createFatigueNotices } from '../src/stamina/fatigueNotices.js';
import { createStockedStore } from './support/homesteadScenario.js';

const setUp = (changes) => {
  const store = createStockedStore([], changes);
  const said = [];
  const world = { isBusy: false };
  const announcer = { isShowing: false, announce: (text) => said.push(text) };
  const notices = createFatigueNotices({ store, announcer, isBusy: () => world.isBusy });
  return { store, said, world, announcer, notices };
};

test('avisa uma vez quando a energia fica baixa, sem repetir', () => {
  const { store, said, notices } = setUp();
  notices.update();
  store.update({ stamina: 20 });
  notices.update();
  notices.update();
  assert.equal(said.length, 1);
  assert.match(said[0], /cochilo/);
});

test('espera a mensagem da vez e as conversas terminarem', () => {
  const { store, said, world, announcer, notices } = setUp();
  announcer.isShowing = true;
  store.update({ stamina: 20 });
  notices.update();
  announcer.isShowing = false;
  world.isBusy = true;
  notices.update();
  assert.deepEqual(said, []);
  world.isBusy = false;
  notices.update();
  assert.equal(said.length, 1);
});

test('quem se recupera antes do aviso não ouve o aviso', () => {
  const { store, said, announcer, notices } = setUp();
  announcer.isShowing = true;
  store.update({ stamina: 20 });
  notices.update();
  store.update({ stamina: 90 });
  notices.update();
  announcer.isShowing = false;
  notices.update();
  assert.deepEqual(said, []);
});

test('o aviso de peso aumenta com a carga e lembra do baú de casa', () => {
  const { store, said, notices } = setUp();
  store.update({ inventory: createInventory(24, [{ itemId: ItemId.STONE, quantity: 40 }]) });
  notices.update();
  assert.match(said[0], /ficando pesada.*baú de casa/);
  store.update({ inventory: createInventory(24, [{ itemId: ItemId.STONE, quantity: 56 }]) });
  notices.update();
  assert.match(said[1], /muito pesada.*baú de casa/);
});

test('fome e sede avisam uma vez cada, com gentileza e sem se atropelar', () => {
  const { store, said, notices } = setUp();
  notices.update();
  store.update({ needs: { satiety: 24, hydration: 24 } });
  Array.from({ length: 5 }, notices.update);
  assert.equal(said.length, 2);
  assert.match(said[0], /lanche/);
  assert.match(said[1], /água/);
  store.update({ needs: { satiety: 10, hydration: 5 } });
  notices.update();
  assert.equal(said.length, 2);
});
