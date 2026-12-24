import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEconomy } from '../src/domain/commerce.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import {
  adoptAnimal,
  advanceAnimals,
  collectProduct,
  fillTrough,
  findResidents,
  isHungry,
} from '../src/domain/husbandry.js';
import { addItem, countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { SPECIES, SpeciesId } from '../src/domain/livestock.js';
import { STRUCTURES, StructureKind } from '../src/domain/structures.js';

const { HEN } = SpeciesId;
const coop = (buildingId, feed = 0) => ({
  buildingId,
  kind: StructureKind.COOP,
  column: 5,
  row: 21,
  storage: [],
  feed,
});
const farmWith = (buildings, balance = 1000) => {
  const state = createGameState();
  return {
    ...state,
    economy: { ...state.economy, balance },
    homestead: { buildings, animals: [], lastId: buildings.length },
  };
};
const adopt = (state) => adoptAnimal(state, HEN).state;
const wait = (state, elapsedMs) => ({
  ...state,
  homestead: advanceAnimals(state.homestead, elapsedMs),
});
const { productMs, price, product, feed } = SPECIES[HEN];

test('adotar exige alojamento com vaga e moedas', () => {
  assert.equal(adoptAnimal(farmWith([]), HEN).reason, FailureReason.NO_HOME);
  assert.equal(adoptAnimal(farmWith([coop('b1')], 0), HEN).reason, FailureReason.NOT_ENOUGH_COINS);

  let state = farmWith([coop('b1')]);
  for (let count = 0; count < STRUCTURES[StructureKind.COOP].stalls; count += 1) state = adopt(state);
  assert.equal(state.economy.balance, 1000 - 4 * price);
  assert.equal(adoptAnimal(state, HEN).reason, FailureReason.NO_HOME);
  const { animals } = state.homestead;
  assert.equal(new Set(animals.map(({ animalId }) => animalId)).size, 4);
  assert.equal(new Set(animals.map(({ name }) => name)).size, 4);
});

test('com o primeiro galinheiro cheio, a próxima galinha vai para o segundo', () => {
  let state = farmWith([coop('b1'), coop('b2')]);
  for (let count = 0; count < 5; count += 1) state = adopt(state);
  assert.equal(findResidents(state.homestead, 'b1').length, 4);
  assert.equal(findResidents(state.homestead, 'b2').length, 1);
});

test('cada porção de ração vira exatamente um ovo, em qualquer ritmo de quadros', () => {
  for (const step of [16, 1000, productMs * 3]) {
    let state = adopt(farmWith([coop('b1', 2)]));
    for (let elapsed = 0; elapsed < productMs + step; elapsed += step) state = wait(state, step);
    const [hen] = state.homestead.animals;
    assert.equal(hen.hasProduct, true);
    assert.equal(state.homestead.buildings[0].feed, 1);
  }
});

test('sem ração a galinha espera com fome, sem adoecer nem botar', () => {
  const state = wait(adopt(farmWith([coop('b1')])), productMs * 10);
  const [hen] = state.homestead.animals;
  assert.equal(hen.hasProduct, false);
  assert.equal(isHungry(hen), true);
});

test('recolher o ovo guarda o item uma vez e libera a próxima postura', () => {
  const laid = wait(adopt(farmWith([coop('b1', 2)])), productMs + 1);
  const [{ animalId }] = laid.homestead.animals;
  const collected = collectProduct(laid, animalId);
  assert.equal(countItem(collected.state.inventory, product), 1);
  assert.equal(collectProduct(collected.state, animalId).reason, FailureReason.NOTHING_READY);

  const full = { ...laid, inventory: laid.inventory.map(() => ({ itemId: ItemId.HOE, quantity: 1 })) };
  assert.equal(collectProduct(full, animalId).reason, FailureReason.INVENTORY_FULL);
});

test('encher o comedouro usa a ração da mochila até o limite', () => {
  const { troughSize } = STRUCTURES[StructureKind.COOP];
  const state = farmWith([coop('b1', troughSize - 2)]);
  assert.equal(fillTrough(state, 'b1').reason, FailureReason.NO_FEED);
  const stocked = { ...state, inventory: addItem(state.inventory, feed, 5).inventory };
  const filled = fillTrough(stocked, 'b1');
  assert.equal(filled.amount, 2);
  assert.equal(countItem(filled.state.inventory, feed), 3);
  assert.equal(filled.state.homestead.buildings[0].feed, troughSize);
  assert.equal(fillTrough(filled.state, 'b1').reason, FailureReason.TROUGH_FULL);
});

test('criar galinhas dá lucro com ração comprada', () => {
  const { buyPrices, sellPrices } = createEconomy();
  assert.ok(sellPrices[product] > buyPrices[feed]);
});

test('sem mudança, o tempo não recria a lista de construções', () => {
  const state = adopt(farmWith([coop('b1', 1)]));
  const eating = wait(state, 16);
  assert.equal(wait(eating, 16).homestead.buildings, eating.homestead.buildings);
  const empty = createGameState();
  assert.equal(wait(empty, 16).homestead, empty.homestead);
});
