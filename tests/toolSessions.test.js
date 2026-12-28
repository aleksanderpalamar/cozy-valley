import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { FishingPhase } from '../src/domain/fishing.js';
import { HARVESTABLES } from '../src/domain/harvesting.js';
import { createLibrary } from '../src/domain/library/reading.js';
import { LessonId } from '../src/domain/library/libraryIds.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { Prop } from '../src/domain/props.js';
import { RegionId } from '../src/domain/regions.js';
import { createFishingSession } from '../src/fishing/fishingSession.js';
import { createHarvestSession } from '../src/harvesting/harvestSession.js';
import {
  createStockedStore,
  createTestLandscape,
  holdItem,
  shedAt,
  withBuildings,
} from './support/homesteadScenario.js';

const tree = { column: 18, row: 13 };
const otherTree = { column: 24, row: 23 };

const setUpHarvest = (stacks, changes) => {
  const store = createStockedStore(stacks, changes);
  const results = [];
  const session = createHarvestSession({
    store,
    regionId: RegionId.FARM,
    landscape: createTestLandscape(store),
    showResult: (result) => results.push(result),
  });
  return { store, session, results };
};

test('os golpes só somam no mesmo alvo', () => {
  const { store, session, results } = setUpHarvest([[ItemId.AXE, 1]]);
  holdItem(store, ItemId.AXE);
  const { strikes } = HARVESTABLES[Prop.TREE];
  session.use(tree);
  session.use(otherTree);
  for (let count = 0; count < strikes; count += 1) session.use(tree);
  assert.deepEqual(results.map(({ remaining }) => remaining), [3, 3, 3, 2, 1, 0]);
  assert.ok(countItem(store.state.inventory, ItemId.WOOD) > 0);
  assert.equal(session.use(tree), false);
});

test('sem machado a árvore só explica o que falta', () => {
  const { session, results } = setUpHarvest([]);
  assert.equal(session.use(tree), true);
  assert.equal(results[0].reason, FailureReason.NEEDS_AXE);
});

test('o machado desmonta uma construção vazia e devolve os materiais', () => {
  const { store, session, results } = setUpHarvest([[ItemId.AXE, 1]], withBuildings([shedAt(22, 26)]));
  holdItem(store, ItemId.AXE);
  const wall = { column: 22, row: 26 };
  for (let count = 0; count < 6; count += 1) session.use(wall);
  assert.equal(results.at(-1).remaining, 0);
  assert.equal(store.state.homestead.buildings.length, 0);
  assert.equal(countItem(store.state.inventory, ItemId.PLANK), 20);
});

const water = { column: 12, row: 23 };
const setUpFishing = (stacks) => {
  const store = createStockedStore(stacks);
  const seen = { failures: [], lessons: [], catches: [], ends: [] };
  const session = createFishingSession({
    store,
    regionId: RegionId.FARM,
    landscape: createTestLandscape(store),
    random: () => 0,
    presenter: {
      showFailure(reason, lessonId) {
        seen.failures.push(reason);
        if (lessonId) seen.lessons.push(lessonId);
      },
      showCatch: (itemId) => seen.catches.push(itemId),
      showEnd: (phase) => seen.ends.push(phase),
    },
  });
  return { store, session, seen };
};
const advanceUntil = (session, phase) => {
  for (let guard = 0; guard < 2000 && session.line?.phase !== phase; guard += 1) session.advance(16);
};

test('pescar com a vara entrega o peixe uma única vez', () => {
  const { store, session, seen } = setUpFishing([[ItemId.FISHING_ROD, 1]]);
  assert.equal(session.cast(water), false);
  holdItem(store, ItemId.FISHING_ROD);
  assert.equal(session.cast(water), true);
  advanceUntil(session, FishingPhase.BITE);
  session.confirm();
  for (let guard = 0; guard < 9 && session.isOpen(); guard += 1) {
    session.confirm();
  }
  assert.equal(seen.catches.length, 1);
  assert.equal(countItem(store.state.inventory, seen.catches[0]), 1);
  assert.equal(session.isOpen(), false);
  session.confirm();
  assert.equal(countItem(store.state.inventory, seen.catches[0]), 1);
});

test('longe da água ou com a mochila cheia a linha não é lançada', () => {
  const dry = setUpFishing([[ItemId.FISHING_ROD, 1]]);
  holdItem(dry.store, ItemId.FISHING_ROD);
  dry.session.cast({ column: 16, row: 12 });
  assert.deepEqual(dry.seen.failures, [FailureReason.NO_WATER]);

  const full = setUpFishing([[ItemId.FISHING_ROD, 1]]);
  holdItem(full.store, ItemId.FISHING_ROD);
  full.store.update({
    inventory: full.store.state.inventory.map((slot) => slot ?? { itemId: ItemId.HOE, quantity: 1 }),
  });
  full.session.cast(water);
  assert.deepEqual(full.seen.failures, [FailureReason.INVENTORY_FULL]);
  assert.equal(full.session.isOpen(), false);
});

test('desistir da pesca recolhe a linha sem entregar nada', () => {
  const { store, session, seen } = setUpFishing([[ItemId.FISHING_ROD, 1]]);
  holdItem(store, ItemId.FISHING_ROD);
  session.cast(water);
  session.close();
  assert.equal(session.isOpen(), false);
  assert.deepEqual(seen.ends, [FishingPhase.RETRIEVED]);
});

test('sem ter lido sobre pesca, a vara só indica o livro e nada é gasto', () => {
  const { store, session, seen } = setUpFishing([[ItemId.FISHING_ROD, 1]]);
  store.update({ library: createLibrary() });
  holdItem(store, ItemId.FISHING_ROD);
  const before = store.state;
  assert.equal(session.cast(water), true);
  assert.equal(session.isOpen(), false);
  assert.equal(store.state, before);
  assert.deepEqual(seen.failures, [FailureReason.NEEDS_LESSON]);
  assert.deepEqual(seen.lessons, [LessonId.FISHING_BASICS]);
});
