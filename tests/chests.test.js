import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BagPage, createBagSession } from '../src/bag/bagSession.js';
import { HOME_CHEST_ID, findChest } from '../src/domain/chests.js';
import { FixtureId, findFixtures } from '../src/domain/fixtures.js';
import { countItem, createInventory } from '../src/domain/inventory.js';
import { ITEM_WEIGHTS } from '../src/domain/itemWeights.js';
import { ItemId } from '../src/domain/items.js';
import { capacityOf, weighSlots } from '../src/domain/load.js';
import { Prop } from '../src/domain/props.js';
import { resolveInteraction } from '../src/domain/interaction.js';
import { RegionId } from '../src/domain/regions.js';
import { STRUCTURES, StructureKind } from '../src/domain/structures.js';
import { mapAsItStarts } from './support/homeScenario.js';
import { createStockedStore, shedAt, withBuildings } from './support/homesteadScenario.js';

const stack = (itemId, quantity) => ({ itemId, quantity });
const setUp = (inventory, changes = {}) => {
  const store = createStockedStore([], { inventory: createInventory(24, inventory), ...changes });
  let view = null;
  const session = createBagSession({
    store,
    regionId: RegionId.HOME,
    render: (next) => (view = next),
    onBuild: () => {},
  });
  return { store, session, view: () => view };
};

test('a casa tem um baú próprio, desde o primeiro dia', () => {
  const ids = findFixtures(mapAsItStarts(RegionId.HOME), RegionId.HOME).map(({ fixtureId }) => fixtureId);
  assert.ok(ids.includes(FixtureId.CHEST));
  const { store, session, view } = setUp([stack(ItemId.WOOD, 9)]);
  session.openChest(HOME_CHEST_ID);
  assert.equal(view().storage.length, 20);
  session.choose(0);
  assert.equal(countItem(store.state.homeChest, ItemId.WOOD), 9);
  assert.equal(countItem(store.state.inventory, ItemId.WOOD), 0);
});

test('retirar do baú traz só o que dá para carregar, sem perder nada', () => {
  const chest = createInventory(20, [stack(ItemId.STONE, 99)]);
  const { store, session, view } = setUp([], { homeChest: chest });
  session.openChest(HOME_CHEST_ID);
  session.choose(24);
  const carried = countItem(store.state.inventory, ItemId.STONE);
  assert.equal(carried, Math.floor(capacityOf(store.state) / ITEM_WEIGHTS[ItemId.STONE]));
  assert.equal(countItem(store.state.homeChest, ItemId.STONE), 99 - carried);
  session.choose(24);
  assert.equal(view().isError, true);
  assert.match(view().text, /pesado/);
  assert.equal(countItem(store.state.inventory, ItemId.STONE), carried);
});

test('o baú também tem limite de peso', () => {
  const { storageWeight } = STRUCTURES[StructureKind.SHED];
  const quantity = Math.floor(storageWeight / ITEM_WEIGHTS[ItemId.STONE]);
  const stacks = Array.from({ length: Math.floor(quantity / 99) }, () => stack(ItemId.STONE, 99));
  const shed = { ...shedAt(22, 26), storage: createInventory(24, stacks) };
  const { store, session } = setUp([stack(ItemId.STONE, 99), stack(ItemId.STONE, 99)], withBuildings([shed]));
  session.openChest('b1');
  session.choose(0);
  session.choose(1);
  const { slots, capacity } = findChest(store.state, 'b1');
  assert.ok(weighSlots(slots) <= capacity);
  const total = countItem(slots, ItemId.STONE) + countItem(store.state.inventory, ItemId.STONE);
  assert.equal(total, (stacks.length + 2) * 99);
});

test('a mochila mostra a carga e deixa comer o alimento escolhido', () => {
  const { store, session, view } = setUp([stack(ItemId.TURNIP, 2), stack(ItemId.STONE, 1)], { stamina: 50 });
  session.open(BagPage.ITEMS);
  assert.equal(view().load.weight, weighSlots(store.state.inventory));
  session.choose(1);
  assert.equal(view().meal, null);
  session.choose(1);
  session.choose(0);
  assert.equal(view().meal.gains.stamina, 10);
  session.eat();
  assert.equal(countItem(store.state.inventory, ItemId.TURNIP), 1);
  assert.equal(store.state.stamina, 50 + 10);
  assert.match(view().text, /energia/);
  session.eat();
  assert.equal(countItem(store.state.inventory, ItemId.TURNIP), 0);
  session.eat();
  assert.equal(store.state.stamina, 70);
});

const chestsIn = (regionId) =>
  findFixtures(mapAsItStarts(regionId), regionId).filter(({ fixtureId }) => fixtureId === FixtureId.CHEST);

test('casa e galpão têm um único baú, do mesmo tamanho', () => {
  [RegionId.HOME, RegionId.SHED].forEach((regionId) => {
    const props = mapAsItStarts(regionId).props.filter(({ type }) => type === Prop.CHEST);
    assert.equal(props.length, 1, regionId);
    const [chest] = chestsIn(regionId);
    assert.deepEqual([chest.column, chest.row], [props[0].column, props[0].row]);
  });
});

test('o baú abre pela frente e pelo lado', () => {
  [RegionId.HOME, RegionId.SHED].forEach((regionId) => {
    const map = mapAsItStarts(regionId);
    const fixtures = findFixtures(map, regionId);
    const [{ column, row }] = chestsIn(regionId);
    [
      [column, row + 1],
      [column + 1, row],
    ].forEach(([standColumn, standRow]) => {
      assert.equal(map.solid[standRow][standColumn], false);
      const position = { x: standColumn * 16 + 8, y: standRow * 16 + 8 };
      assert.equal(resolveInteraction(position, { fixtures })?.fixtureId, FixtureId.CHEST);
    });
  });
});

test('o baú da gruta continua sendo só parte da história', () => {
  assert.equal(chestsIn(RegionId.CAVE).length, 0);
});
