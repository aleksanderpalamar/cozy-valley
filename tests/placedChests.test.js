import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listStructures } from '../src/bag/bagPages.js';
import { BagPage, createBagSession } from '../src/bag/bagSession.js';
import { createBuildingSession } from '../src/building/buildingSession.js';
import { findChest } from '../src/domain/chests.js';
import { dismantle, moveBuilding } from '../src/domain/construction.js';
import { Direction } from '../src/domain/direction.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FixtureId, findPlacedChests } from '../src/domain/fixtures.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { HOME_CHEST } from '../src/domain/loadConfig.js';
import { RegionId } from '../src/domain/regions.js';
import { STRUCTURES, StructureKind } from '../src/domain/structures.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { isValidSaveData } from '../src/saves/saveSchema.js';
import { createStockedStore, farmMap, holdItem } from './support/homesteadScenario.js';

const { CHEST } = StructureKind;
const stack = (itemId, quantity) => ({ itemId, quantity });
const costs = (times) =>
  STRUCTURES[CHEST].materials.map(({ itemId, quantity }) => [itemId, quantity * times]);

const setUp = (stacks = costs(2)) => {
  const store = createStockedStore([...stacks, [ItemId.HAMMER, 1]]);
  const player = { target: { column: 24, row: 25 }, facing: Direction.UP, tiles: [{ column: 24, row: 26 }] };
  const presenter = { renderPreview: () => {}, showBuilt: () => {}, showFailure: () => {} };
  const building = createBuildingSession({ store, map: farmMap, player, presenter });
  const place = (column) => {
    player.target = { column, row: 25 };
    building.start({ kind: CHEST, buildingId: null });
    building.confirm();
  };
  return { store, building, place };
};

const openBag = (store, chestId) => {
  let view = null;
  const bag = createBagSession({ store, regionId: RegionId.FARM, render: (next) => (view = next), onBuild: () => {} });
  bag.openChest(chestId);
  return { bag, view: () => view };
};

test('dá para fabricar mais de um baú, cada um com o próprio espaço', () => {
  const { store, building, place } = setUp();
  place(24);
  assert.equal(building.isActive(), false);
  place(26);
  const { buildings } = store.state.homestead;
  assert.equal(buildings.length, 2);
  STRUCTURES[CHEST].materials.forEach(({ itemId }) =>
    assert.equal(countItem(store.state.inventory, itemId), 0),
  );
  const [first, second] = buildings.map(({ buildingId }) => buildingId);
  assert.equal(findChest(store.state, first).slots.length, HOME_CHEST.slots);
  assert.equal(findChest(store.state, first).capacity, HOME_CHEST.capacity);

  store.update({ inventory: createInventory(24, [stack(ItemId.STONE, 9)]) });
  openBag(store, first).bag.choose(0);
  assert.equal(countItem(findChest(store.state, first).slots, ItemId.STONE), 9);
  assert.equal(countItem(findChest(store.state, second).slots, ItemId.STONE), 0);
});

test('o baú da fazenda abre de perto; vazio e com o machado na mão, pode ser desmontado', () => {
  const { store, place } = setUp([...costs(1), [ItemId.AXE, 1]]);
  place(24);
  const [{ buildingId }] = store.state.homestead.buildings;
  const [chest] = findPlacedChests(store.state);
  assert.equal(chest.fixtureId, FixtureId.CHEST);
  assert.equal(chest.buildingId, buildingId);
  holdItem(store, ItemId.AXE);
  assert.deepEqual(findPlacedChests(store.state), []);

  openBag(store, buildingId).bag.choose(0);
  assert.equal(findPlacedChests(store.state).length, 1);
  assert.equal(dismantle(store.state, buildingId).reason, FailureReason.NOT_EMPTY);
});

test('mudar o baú de lugar leva junto o que está guardado', () => {
  const { store, place } = setUp();
  place(24);
  const [{ buildingId }] = store.state.homestead.buildings;
  openBag(store, buildingId).bag.choose(0);
  const moves = listStructures(store.state, RegionId.FARM).map(({ label }) => label);
  assert.ok(moves.some((label) => /Mudar de lugar: Baú/.test(label)));
  const target = { column: 26, row: 25, playerTiles: [] };
  const moved = moveBuilding(store.state, { map: farmMap, buildingId, ...target });
  assert.equal(moved.ok, true);
  assert.equal(countItem(findChest(moved.state, buildingId).slots, ItemId.HOE), 1);
});

test('baú lotado avisa e sugere fabricar outro, sem perder a pilha', () => {
  const { store } = setUp();
  store.update({ homeChest: createInventory(20, Array(20).fill(stack(ItemId.EGG, 99))) });
  const { bag, view } = openBag(store, 'home');
  const before = store.state;
  bag.choose(0);
  assert.equal(view().page, BagPage.CHEST);
  assert.equal(view().isError, true);
  assert.match(view().text, /lotado.*Construir/);
  assert.equal(store.state, before);
});

test('os baús fabricados e o conteúdo deles são salvos', () => {
  const { store, place } = setUp();
  place(24);
  openBag(store, store.state.homestead.buildings[0].buildingId).bag.choose(0);
  const data = JSON.parse(JSON.stringify(captureSaveData(store.state)));
  assert.equal(isValidSaveData(data), true);
  assert.deepEqual(restoreGameState(data).homestead, store.state.homestead);
});
