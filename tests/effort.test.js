import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBuildingSession } from '../src/building/buildingSession.js';
import { Direction } from '../src/domain/direction.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { buyItem } from '../src/domain/commerce.js';
import { RegionId } from '../src/domain/regions.js';
import { EFFORTS, Effort } from '../src/domain/staminaConfig.js';
import { StructureKind } from '../src/domain/structures.js';
import { createFarmingSession } from '../src/farming/farmingSession.js';
import { createFishingSession } from '../src/fishing/fishingSession.js';
import { createHarvestSession } from '../src/harvesting/harvestSession.js';
import { createStockedStore, createTestLandscape, farmMap, holdItem } from './support/homesteadScenario.js';

const tree = { column: 18, row: 13 };
const field = { column: 28, row: 10 };
const water = { column: 12, row: 23 };
const spentBy = (store, act) => {
  const before = store.state.stamina;
  act();
  return Number((before - store.state.stamina).toFixed(6));
};

const setUpFarming = (changes) => {
  const store = createStockedStore([], changes);
  const results = [];
  const session = createFarmingSession({
    store,
    landscape: createTestLandscape(store),
    presenter: {
      renderPlots: () => {},
      renderInventory: () => {},
      showResult: (result) => results.push(result),
    },
  });
  return { store, session, results };
};
const setUpHarvest = (stacks, changes) => {
  const store = createStockedStore(stacks, changes);
  const results = [];
  const session = createHarvestSession({
    store,
    regionId: RegionId.FARM,
    landscape: createTestLandscape(store),
    showResult: (result) => results.push(result),
  });
  holdItem(store, ItemId.AXE);
  return { store, session, results };
};
const setUpFishing = (stacks, changes) => {
  const store = createStockedStore(stacks, changes);
  const failures = [];
  const session = createFishingSession({
    store,
    regionId: RegionId.FARM,
    landscape: createTestLandscape(store),
    random: () => 0,
    presenter: {
      showFailure: (reason) => failures.push(reason),
      showCatch: () => {},
      showEnd: () => {},
    },
  });
  holdItem(store, ItemId.FISHING_ROD);
  return { store, session, failures };
};

test('arar e regar cobram uma vez; repetir sem efeito e plantar não cobram', () => {
  const { store, session } = setUpFarming();
  const use = () => session.use(field);
  assert.equal(spentBy(store, use), EFFORTS[Effort.TILL].cost);
  assert.equal(spentBy(store, use), 0);
  holdItem(store, ItemId.TURNIP_SEEDS);
  assert.equal(spentBy(store, use), 0);
  holdItem(store, ItemId.WATERING_CAN);
  assert.equal(spentBy(store, use), EFFORTS[Effort.WATER].cost);
  assert.equal(spentBy(store, use), 0);
});

test('cansada demais, a enxada não muda a terra e explica o motivo', () => {
  const { store, session, results } = setUpFarming({ stamina: 3 });
  assert.equal(session.canUse(field), false);
  session.use(field);
  assert.equal(results[0].reason, FailureReason.TOO_TIRED);
  assert.equal(store.state.plots.size, 0);
  assert.equal(store.state.stamina, 3);
});

test('cada golpe cobra um esforço, e o cansaço guarda os golpes já dados', () => {
  const { store, session, results } = setUpHarvest([[ItemId.AXE, 1]]);
  assert.equal(spentBy(store, () => session.use(tree)), EFFORTS[Effort.CHOP].cost);
  store.update({ stamina: 5 });
  assert.equal(spentBy(store, () => session.use(tree)), 0);
  assert.equal(results.at(-1).reason, FailureReason.TOO_TIRED);
  store.update({ stamina: 90 });
  session.use(tree);
  assert.equal(results.at(-1).remaining, 2);
});

test('com a mochila pesada a árvore fica de pé e nada é gasto', () => {
  const { store, session, results } = setUpHarvest([
    [ItemId.AXE, 1],
    [ItemId.STONE, 50],
  ]);
  assert.equal(spentBy(store, () => session.use(tree)), 0);
  assert.equal(results[0].reason, FailureReason.TOO_HEAVY);
  assert.deepEqual(store.state.land.cleared, {});
});

test('lançar a linha cobra uma vez; puxar e errar a água não cobram', () => {
  const { store, session } = setUpFishing([[ItemId.FISHING_ROD, 1]]);
  assert.equal(spentBy(store, () => session.cast({ column: 16, row: 12 })), 0);
  assert.equal(spentBy(store, () => session.cast(water)), EFFORTS[Effort.FISH].cost);
  assert.equal(spentBy(store, session.confirm), 0);
});

test('cansada ou carregada demais, a linha nem é lançada', () => {
  const tired = setUpFishing([[ItemId.FISHING_ROD, 1]], { stamina: 1 });
  tired.session.cast(water);
  assert.deepEqual(tired.failures, [FailureReason.TOO_TIRED]);
  const heavy = setUpFishing([
    [ItemId.FISHING_ROD, 1],
    [ItemId.STONE, 60],
  ]);
  assert.equal(spentBy(heavy.store, () => heavy.session.cast(water)), 0);
  assert.deepEqual(heavy.failures, [FailureReason.TOO_HEAVY]);
  assert.equal(heavy.session.isOpen(), false);
});

test('construir cobra esforço junto com o material, ou nenhum dos dois', () => {
  const player = { target: { column: 24, row: 25 }, facing: Direction.UP, tiles: [{ column: 24, row: 26 }] };
  const failures = [];
  const store = createStockedStore([[ItemId.PLANK, 2], [ItemId.HAMMER, 1]], { stamina: 2 });
  const presenter = {
    renderPreview: () => {},
    showBuilt: () => {},
    showFailure: (reason) => failures.push(reason),
  };
  const session = createBuildingSession({ store, map: farmMap, player, presenter });
  session.start({ kind: StructureKind.FENCE, buildingId: null });
  session.confirm();
  assert.deepEqual(failures, [FailureReason.TOO_TIRED]);
  assert.equal(countItem(store.state.inventory, ItemId.PLANK), 2);
  store.update({ stamina: 50 });
  assert.equal(spentBy(store, session.confirm), EFFORTS[Effort.ASSEMBLE].cost);
  assert.equal(countItem(store.state.inventory, ItemId.PLANK), 1);
});

test('comprar com a mochila pesada não cobra moedas', () => {
  const { state } = createStockedStore([[ItemId.STONE, 60]]);
  const rich = { ...state, economy: { ...state.economy, balance: 999 } };
  assert.equal(buyItem(rich, Object.keys(rich.economy.buyPrices)[0]).reason, FailureReason.TOO_HEAVY);
});
