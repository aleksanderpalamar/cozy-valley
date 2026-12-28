import assert from 'node:assert/strict';
import { test } from 'node:test';
import { UseKind, consumeAt } from '../src/domain/consume.js';
import { FOODS } from '../src/domain/foods.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItem, countItem, createInventory, removeItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { restUntil } from '../src/domain/rest.js';
import { SHELF_HOURS, ageFood, isPerishable, isSpoilingSoon } from '../src/domain/shelfLife.js';
import { moveStack, swapSlots } from '../src/domain/storage.js';
import { passTime } from '../src/domain/time/passTime.js';
import { GAME_HOUR } from '../src/domain/time/timeConfig.js';
import { describeMeal } from '../src/eating/describeMeal.js';
import { describeFreshness } from '../src/pantry/freshnessText.js';
import { createGameStore } from '../src/gameStore.js';
import { PantryState, createSpoilWatch, readPantry } from '../src/pantry/freshnessWatch.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SAVE_MIGRATIONS } from '../src/saves/saveMigrations.js';
import { findSaveIssues } from '../src/saves/saveSchema.js';

const { TURNIP, DEW_MINNOW, JAM, SPOILED_FOOD, STONE } = ItemId;
const FISH_HOURS = SHELF_HOURS[DEW_MINNOW];
const stack = (itemId, quantity = 1, age = 0) => ({ itemId, quantity, ...(age > 0 && { age }) });
const carrying = (items, changes = {}) => ({
  ...createGameState(),
  inventory: createInventory(24, items),
  ...changes,
});
const wait = (state, hours) => passTime(state, hours * GAME_HOUR);

test('todo alimento tem prazo, menos a geleia, que já é uma conserva', () => {
  const lasting = Object.keys(FOODS).filter((itemId) => !isPerishable(itemId));
  assert.deepEqual(lasting, [JAM]);
  assert.ok(Object.keys(SHELF_HOURS).every((itemId) => itemId in FOODS));
});

test('na mochila a comida envelhece hora a hora e estraga no prazo', () => {
  const start = carrying([stack(DEW_MINNOW, 3), stack(STONE, 2), stack(JAM)]);
  const almost = wait(start, FISH_HOURS - 1);
  assert.deepEqual(almost.inventory[0], stack(DEW_MINNOW, 3, FISH_HOURS - 1));
  const { inventory } = wait(almost, 1);
  assert.deepEqual(inventory[0], stack(SPOILED_FOOD, 3));
  assert.deepEqual(inventory.slice(1, 3), [stack(STONE, 2), stack(JAM)]);
});

test('no baú a comida se conserva e guarda a idade que tinha', () => {
  const old = stack(DEW_MINNOW, 2, 10);
  const { from, to } = moveStack([old], createInventory(2), 0);
  const stored = wait(carrying([], { homeChest: createInventory(24, to) }), 10 * FISH_HOURS);
  assert.deepEqual(stored.homeChest[0], old);
  assert.equal(from[0], null);
  assert.deepEqual(moveStack(to, [null], 0).to[0], old);
});

test('dormir também conta as horas', () => {
  const state = carrying([stack(TURNIP)]);
  const { inventory } = restUntil(state, { day: state.clock.day + 1, minutes: state.clock.minutes });
  assert.equal(inventory[0].age, 24);
});

test('sem comida na mochila, o tempo não troca a lista de itens', () => {
  const { inventory } = carrying([stack(STONE, 4)]);
  assert.equal(ageFood(inventory, 5), inventory);
});

test('juntar pilhas faz a média das idades', () => {
  const picked = addItem([stack(TURNIP, 1, 30)], TURNIP, 2).inventory;
  assert.deepEqual(picked[0], stack(TURNIP, 3, 10));
  const merged = swapSlots([stack(TURNIP, 1, 8), stack(TURNIP, 1, 4)], 0, 1);
  assert.deepEqual(merged, [null, stack(TURNIP, 2, 6)]);
});

test('vender e cozinhar gastam primeiro o mais antigo; comer usa o espaço escolhido', () => {
  const slots = [stack(TURNIP, 2, 3), stack(TURNIP, 2, 90)];
  assert.deepEqual(removeItem(slots, TURNIP, 1).inventory, [slots[0], stack(TURNIP, 1, 90)]);
  const hungry = carrying(slots, { needs: { satiety: 20, hydration: 20 } });
  assert.deepEqual(consumeAt(hungry, 0).state.inventory.slice(0, 2), [stack(TURNIP, 1, 3), slots[1]]);
});

test('comida estragada não alimenta: volta inteira para a terra', () => {
  const state = carrying([stack(SPOILED_FOOD, 4)]);
  const result = consumeAt(state, 0);
  assert.equal(result.kind, UseKind.DISCARD);
  assert.equal(countItem(result.state.inventory, SPOILED_FOOD), 0);
  assert.deepEqual(result.state.needs, state.needs);
  assert.match(describeMeal(result), /voltou para a terra/);
});

test('a mochila mostra quanto dura, e o baú, que está conservado', () => {
  assert.equal(describeFreshness(stack(DEW_MINNOW)), 'dura mais 2 dias');
  assert.equal(describeFreshness(stack(DEW_MINNOW, 1, FISH_HOURS - 1)), 'dura mais 1 hora');
  assert.equal(describeFreshness(stack(DEW_MINNOW), { isStored: true }), 'conservado no baú');
  assert.equal(describeFreshness(stack(STONE)), null);
  assert.equal(describeFreshness(null), null);
});

test('a mochila avisa quando algo está perto de estragar', () => {
  const soon = stack(DEW_MINNOW, 1, FISH_HOURS * 0.75);
  assert.equal(isSpoilingSoon(soon), true);
  assert.equal(readPantry(carrying([stack(DEW_MINNOW)])), PantryState.FRESH);
  assert.equal(readPantry(carrying([soon])), PantryState.SOON);
});

test('o aviso de comida estragada sobrevive à noite de sono e não se repete', () => {
  const store = createGameStore(carrying([stack(DEW_MINNOW)]));
  const evening = createSpoilWatch(store);
  evening.look();
  assert.equal(evening.isWaiting(), false);

  store.update(wait(store.state, FISH_HOURS));
  const morning = createSpoilWatch(store);
  morning.look();
  assert.equal(morning.isWaiting(), true);
  assert.match(morning.take(), /estragou/);

  const nextRoom = createSpoilWatch(store);
  [morning, nextRoom].forEach((watch) => {
    watch.look();
    assert.equal(watch.isWaiting(), false);
  });
});

test('a idade vai e volta no save, e idades impossíveis são recusadas', () => {
  const data = captureSaveData(carrying([stack(TURNIP, 2, 7)]));
  assert.deepEqual(findSaveIssues(data), []);
  assert.equal(restoreGameState(data).inventory[0].age, 7);
  [stack(TURNIP, 1, SHELF_HOURS[TURNIP]), stack(TURNIP, 1, 1.5), stack(STONE, 1, 2)].forEach((slot) =>
    assert.deepEqual(findSaveIssues({ ...data, inventory: data.inventory.with(0, slot) }), ['inventory']),
  );
  assert.equal(SAVE_MIGRATIONS[26](data), data);
});
