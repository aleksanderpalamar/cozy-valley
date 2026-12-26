import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTool, maxDurabilityOf } from '../src/domain/durability.js';
import { FishingPhase, resolveCursor } from '../src/domain/fishing.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { plotKey } from '../src/domain/plots.js';
import { RegionId } from '../src/domain/regions.js';
import { WearEvent } from '../src/domain/toolUse.js';
import { createFarmingSession } from '../src/farming/farmingSession.js';
import { createFishingSession } from '../src/fishing/fishingSession.js';
import { createGameStore } from '../src/gameStore.js';
import { createHarvestSession } from '../src/harvesting/harvestSession.js';
import { createTestLandscape, shedAt, withBuildings } from './support/homesteadScenario.js';
import { withPracticalLessons } from './support/learned.js';

const FIELD = { column: 16, row: 12 };
const TREE = { column: 18, row: 13 };
const ROCK = { column: 24, row: 22 };
const WATER = { column: 12, row: 23 };

const setUp = (tools, changes = {}) => {
  const slots = tools.map(([itemId, durability], index) => ({
    ...createTool(itemId),
    toolId: `t${index + 1}`,
    durability: durability ?? maxDurabilityOf(itemId),
    ...(itemId === ItemId.WATERING_CAN && { water: 5 }),
  }));
  const store = createGameStore({
    ...withPracticalLessons(createGameState()),
    inventory: createInventory(24, slots),
    lastToolId: slots.length,
    selectedSlot: 0,
    ...changes,
  });
  const results = [];
  const showResult = (result) => results.push(result);
  const landscape = createTestLandscape(store);
  const farming = createFarmingSession({
    store,
    landscape,
    presenter: { showResult, renderPlots() {}, renderInventory() {} },
  });
  const harvesting = createHarvestSession({ store, landscape, showResult, regionId: RegionId.FARM });
  return { store, farming, harvesting, results, slot: (index = 0) => store.state.inventory[index] };
};

const plotWith = (plot) => ({ plots: new Map([[plotKey(FIELD), { moistureMs: 0, crop: null, ...plot }]]) });

test('arar, regar e desfazer o canteiro gastam um uso cada, e só quando dão certo', () => {
  [
    [ItemId.HOE, {}],
    [ItemId.WATERING_CAN, plotWith({})],
    [ItemId.PICKAXE, plotWith({})],
  ].forEach(([itemId, changes]) => {
    const { farming, slot, results } = setUp([[itemId]], changes);
    farming.canUse(FIELD);
    farming.canUse(FIELD);
    assert.equal(slot().durability, maxDurabilityOf(itemId), 'a prévia não gasta');
    farming.use(FIELD);
    farming.use(FIELD);
    assert.deepEqual(results.map(({ ok }) => ok), [true, false]);
    assert.equal(slot().durability, maxDurabilityOf(itemId) - 1, itemId);
  });
});

test('ação recusada, cansaço, colheita e troca de item não gastam', () => {
  const max = maxDurabilityOf(ItemId.HOE);
  const invalid = setUp([[ItemId.HOE]]);
  invalid.farming.use({ column: 12, row: 14 });
  invalid.harvesting.use(TREE);
  invalid.farming.selectSlot(3);
  invalid.farming.selectSlot(0);
  assert.equal(invalid.slot().durability, max);

  const tired = setUp([[ItemId.HOE]], { stamina: 1 });
  tired.farming.use(FIELD);
  assert.equal(tired.results[0].ok, false);
  assert.equal(tired.slot().durability, max);

  const ripe = setUp([[ItemId.HOE]], plotWith({ crop: { cropId: 'turnip', growthMs: 1e9 } }));
  ripe.farming.use(FIELD);
  assert.equal(ripe.results[0].harvested, ItemId.TURNIP);
  assert.equal(ripe.slot().durability, max);
});

test('cada golpe em árvore, pedra e construção gasta um uso', () => {
  const axe = setUp([[ItemId.AXE]], withBuildings([shedAt(22, 26)]));
  axe.harvesting.use(TREE);
  axe.harvesting.use({ column: 22, row: 26 });
  assert.equal(axe.slot().durability, maxDurabilityOf(ItemId.AXE) - 2);

  const pickaxe = setUp([[ItemId.PICKAXE]]);
  const rock = createTestLandscape(pickaxe.store).current.props.find(({ type }) => type === 'rock') ?? ROCK;
  pickaxe.harvesting.use(rock);
  assert.equal(pickaxe.slot().durability, maxDurabilityOf(ItemId.PICKAXE) - 1);
});

test('o último golpe derruba a árvore, entrega a madeira uma vez e só então a ferramenta quebra', () => {
  const { store, harvesting, results, slot } = setUp([[ItemId.AXE, 4], [ItemId.AXE, 50]]);
  const updates = [];
  store.subscribe((state) => updates.push(state));
  for (let strike = 0; strike < 4; strike += 1) harvesting.use(TREE);
  assert.equal(updates.length, 4);
  assert.equal(results.at(-1).wear.event, WearEvent.BROKEN);
  assert.equal(countItem(store.state.inventory, ItemId.WOOD), 4);
  assert.equal(countItem(updates[2].inventory, ItemId.WOOD), 0);
  assert.notEqual(slot(0)?.itemId, ItemId.AXE);
  assert.deepEqual([slot(1).toolId, slot(1).durability], ['t2', 50]);
  assert.equal(harvesting.use(TREE), false);
  assert.equal(countItem(store.state.inventory, ItemId.WOOD), 4);
});

test('quebrar no meio da árvore não perde os golpes: outra ferramenta termina', () => {
  const { store, farming, harvesting } = setUp([[ItemId.AXE, 2], [ItemId.AXE, 50]]);
  harvesting.use(TREE);
  harvesting.use(TREE);
  farming.selectSlot(1);
  harvesting.use(TREE);
  harvesting.use(TREE);
  assert.equal(countItem(store.state.inventory, ItemId.WOOD), 4);
  assert.equal(store.state.inventory[1].durability, 48);
});

test('com a mochila cheia, o golpe recusado não gasta nem quebra', () => {
  const { store, harvesting, slot } = setUp([[ItemId.AXE, 1]]);
  store.update({
    inventory: store.state.inventory.map((item) => item ?? { itemId: ItemId.BREAD, quantity: 99 }),
  });
  harvesting.use(TREE);
  assert.equal(slot().durability, 1);
});

const goFishing = (durability) => {
  const scenario = setUp([[ItemId.FISHING_ROD, durability], [ItemId.FISHING_ROD, 40]]);
  const ends = [];
  const catches = [];
  const session = createFishingSession({
    store: scenario.store,
    regionId: RegionId.FARM,
    landscape: createTestLandscape(scenario.store),
    random: () => 0,
    presenter: {
      showFailure() {},
      showCatch: (fishId) => catches.push(fishId),
      showEnd: (phase, wear) => ends.push({ phase, wear }),
    },
  });
  const wait = (phase) => {
    while (session.line && session.line.phase !== phase) session.advance(50);
  };
  const fight = (wantsHit) => {
    while (session.line) {
      const { start, width } = session.line.zone;
      const cursor = resolveCursor(session.line);
      if ((cursor >= start && cursor <= start + width) === wantsHit) session.confirm();
      session.advance(16);
    }
  };
  const hook = () => {
    session.cast(WATER);
    wait(FishingPhase.BITE);
    session.confirm();
  };
  return { ...scenario, session, ends, catches, wait, fight, hook };
};

test('pescar gasta a vara quando há luta, dê peixe ou não', () => {
  [true, false].forEach((wantsHit) => {
    const { slot, hook, fight, ends } = goFishing(10);
    hook();
    fight(wantsHit);
    assert.equal(ends[0].phase, wantsHit ? FishingPhase.CAUGHT : FishingPhase.ESCAPED);
    assert.deepEqual([slot(0).durability, slot(1).durability], [9, 40]);
  });
});

test('recolher, desistir, perder a hora ou lançar fora da água não gastam a vara', () => {
  const early = goFishing(10);
  early.session.cast(WATER);
  early.wait(FishingPhase.WAITING);
  early.session.confirm();
  const closed = goFishing(10);
  closed.hook();
  closed.session.close();
  const late = goFishing(10);
  late.session.cast(WATER);
  while (late.session.line) late.session.advance(100);
  const dry = goFishing(10);
  dry.session.cast(FIELD);
  [early, closed, late, dry].forEach(({ slot }) => assert.equal(slot().durability, 10));
});

test('a vara quebra depois de entregar o último peixe, mesmo se a mão mudou no meio', () => {
  const { store, farming, hook, fight, catches, ends, slot } = goFishing(1);
  hook();
  farming.selectSlot(1);
  fight(true);
  assert.equal(catches.length, 1);
  assert.equal(ends[0].wear.event, WearEvent.BROKEN);
  assert.equal(countItem(store.state.inventory, catches[0]), 1);
  assert.equal(countItem(store.state.inventory, ItemId.FISHING_ROD), 1);
  assert.equal(slot(1).durability, 40);
});
