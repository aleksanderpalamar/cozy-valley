import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dropFromBag } from '../src/bag/bagDropping.js';
import { BagPage, createBagSession } from '../src/bag/bagSession.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { toPixels } from '../src/domain/location.js';
import { RegionId } from '../src/domain/regions.js';
import { FAILURE_MESSAGES } from '../src/failureMessages.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { createStockedStore, farmMap } from './support/homesteadScenario.js';

const setUp = (stacks) => {
  const location = { regionId: RegionId.FARM, column: 30, row: 14, facing: 'down' };
  const store = createStockedStore(stacks, { location });
  const views = [];
  const session = createBagSession({
    store,
    regionId: RegionId.FARM,
    readFloor: () => farmMap,
    render: (view) => views.push(view),
    onBuild: () => {},
  });
  session.open(BagPage.ITEMS);
  const indexOf = (itemId) => store.state.inventory.findIndex((slot) => slot?.itemId === itemId);
  return { store, session, view: () => views.at(-1), indexOf };
};
const left = ({ state }, itemId) => countItem(state.inventory, itemId);

test('arrastar para fora solta uma unidade, e a mochila continua aberta', () => {
  const { store, session, view, indexOf } = setUp([[ItemId.SPOILED_FOOD, 4]]);
  session.drop(indexOf(ItemId.SPOILED_FOOD));
  assert.equal(left(store, ItemId.SPOILED_FOOD), 3);
  assert.match(view().text, /no chão: 1 Comida estragada\..*3 minutos/);
  assert.equal(view().isError, false);
});

test('com Ctrl, os espaços marcados caem inteiros de uma vez', () => {
  const { store, session, view, indexOf } = setUp([[ItemId.SPOILED_FOOD, 4], [ItemId.WOOD, 6]]);
  const [food, wood, seeds] = [ItemId.SPOILED_FOOD, ItemId.WOOD, ItemId.TURNIP_SEEDS].map(indexOf);
  session.mark(food);
  session.mark(seeds);
  assert.deepEqual(view().marked, [food, seeds]);
  session.mark(seeds);
  assert.deepEqual(view().marked, [food]);
  session.drop(wood, { isAdding: true });
  assert.deepEqual([left(store, ItemId.SPOILED_FOOD), left(store, ItemId.WOOD)], [0, 0]);
  assert.equal(left(store, ItemId.TURNIP_SEEDS), 15);
  assert.equal(store.state.drops.length, 2);
  assert.deepEqual(view().marked, []);
  assert.match(view().text, /4 Comida estragada, 6 Madeira\./);
});

test('arrastar um dos marcados leva todos; arrastar outro leva só uma unidade dele', () => {
  const { store, session, indexOf } = setUp([[ItemId.SPOILED_FOOD, 4], [ItemId.WOOD, 6]]);
  session.mark(indexOf(ItemId.SPOILED_FOOD));
  session.drop(indexOf(ItemId.WOOD));
  assert.deepEqual([left(store, ItemId.SPOILED_FOOD), left(store, ItemId.WOOD)], [4, 5]);
  session.mark(indexOf(ItemId.SPOILED_FOOD));
  session.mark(indexOf(ItemId.WOOD));
  session.drop(indexOf(ItemId.WOOD));
  assert.deepEqual([left(store, ItemId.SPOILED_FOOD), left(store, ItemId.WOOD)], [0, 0]);
});

test('o badalo volta para a mochila com o motivo', () => {
  const { store, session, view, indexOf } = setUp([[ItemId.BELL_TONGUE, 1]]);
  const reason = FAILURE_MESSAGES[FailureReason.ONE_OF_A_KIND];
  session.drop(indexOf(ItemId.BELL_TONGUE));
  assert.deepEqual([view().text, view().isError, left(store, ItemId.BELL_TONGUE)], [reason, true, 1]);
  session.mark(indexOf(ItemId.BELL_TONGUE));
  session.drop(indexOf(ItemId.WATERING_CAN), { isAdding: true });
  assert.ok(view().text.includes(reason));
  assert.equal(left(store, ItemId.WATERING_CAN), 0);
});

test('espaço vazio, outra página e mochila fechada não soltam nada', () => {
  const { store, session, view } = setUp([]);
  const before = store.state;
  session.mark(23);
  assert.deepEqual(view().marked, []);
  session.drop(23);
  session.open(BagPage.CRAFT);
  session.mark(0);
  session.drop(0);
  session.close();
  session.mark(0);
  session.drop(0);
  assert.equal(store.state, before);
});

test('remando o item cai longe do casco; no fundo e em terra, cai perto', () => {
  const distanceIn = (regionId) => {
    const { state } = createStockedStore([]);
    const location = { regionId, column: 30, row: 14, facing: 'right' };
    const floor = { solid: Array.from({ length: 40 }, () => Array(60).fill(false)) };
    const here = { ...state, location, sea: { ...state.sea, isAboard: true } };
    const [{ x }] = dropFromBag(here, floor, { marked: [], index: 0, isAdding: false }).state.drops;
    return x - toPixels(location).x;
  };
  assert.equal(distanceIn(RegionId.OPEN_SEA), 44);
  assert.equal(distanceIn(RegionId.SEA_REEF), 16);
  assert.equal(distanceIn(RegionId.VILLAGE), 16);
});
