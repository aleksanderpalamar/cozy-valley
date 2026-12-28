import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BagPage, createBagSession } from '../src/bag/bagSession.js';
import { CROPS } from '../src/domain/crops.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { RegionId } from '../src/domain/regions.js';
import { StructureKind } from '../src/domain/structures.js';
import { EditRequest } from '../src/editor/editRequests.js';
import { createStockedStore, shedAt, withBuildings } from './support/homesteadScenario.js';

const setUp = (stacks, { regionId = RegionId.FARM, buildings = [] } = {}) => {
  const store = createStockedStore(stacks, withBuildings(buildings));
  const seen = { views: [], builds: [] };
  const session = createBagSession({
    store,
    regionId,
    render: (view) => seen.views.push(view),
    onBuild: (plan) => seen.builds.push(plan),
  });
  const view = () => seen.views.at(-1);
  const pick = (pattern) => session.choose(view().options.findIndex(({ label }) => pattern.test(label)));
  return { store, session, seen, view, pick };
};

test('a mochila abre, troca de página em ciclo e fecha', () => {
  const { session, view } = setUp();
  session.toggle();
  assert.equal(view().page, BagPage.ITEMS);
  session.nextPage();
  assert.equal(view().page, BagPage.CRAFT);
  session.nextPage();
  assert.equal(view().page, BagPage.BUILD);
  session.nextPage();
  assert.equal(view().page, BagPage.ALMANAC);
  session.nextPage();
  assert.equal(view().page, BagPage.ITEMS);
  session.toggle();
  assert.equal(session.isOpen(), false);
  assert.equal(view(), null);
});

test('escolher dois espaços troca os itens entre a mochila e os espaços rápidos', () => {
  const { store, session, view } = setUp();
  session.toggle();
  const [hoe] = store.state.inventory;
  session.choose(0);
  assert.equal(view().held, 0);
  session.choose(20);
  assert.equal(view().held, null);
  assert.equal(store.state.inventory[0], null);
  assert.deepEqual(store.state.inventory[20], hoe);
});

test('fabricar mostra o que falta, consome e mantém a receita escolhida', () => {
  const { store, session, view, pick } = setUp([
    [ItemId.STICK, 3],
    [ItemId.STONE, 3],
    [ItemId.FIBER, 2],
  ]);
  session.open(BagPage.CRAFT);
  const { ingredients, isAvailable } = view().options.find(({ label }) => /Machado/.test(label));
  assert.equal(isAvailable, true);
  assert.deepEqual(ingredients[0], { itemId: ItemId.STICK, owned: 3, required: 3 });

  pick(/Machado/);
  assert.equal(countItem(store.state.inventory, ItemId.AXE), 1);
  assert.match(view().options[view().selected].label, /Machado/);
  const before = store.state;
  pick(/Picareta/);
  assert.equal(view().isError, true);
  assert.equal(store.state, before);
});

test('escolher uma construção possível fecha a mochila e começa a prévia', () => {
  const { session, seen, pick } = setUp([[ItemId.PLANK, 3], [ItemId.HAMMER, 1]]);
  session.open(BagPage.BUILD);
  pick(/Cerca/);
  assert.deepEqual(seen.builds, [{ type: EditRequest.BUILD, kind: StructureKind.FENCE }]);
  assert.equal(session.isOpen(), false);
});

test('sem materiais ou longe da fazenda a construção não começa', () => {
  const poor = setUp([[ItemId.HAMMER, 1]]);
  poor.session.open(BagPage.BUILD);
  poor.pick(/Cerca/);
  const away = setUp([[ItemId.PLANK, 3], [ItemId.HAMMER, 1]], { regionId: RegionId.VILLAGE });
  away.session.open(BagPage.BUILD);
  away.pick(/Cerca/);
  [poor, away].forEach(({ seen, view }) => {
    assert.equal(seen.builds.length, 0);
    assert.equal(view().isError, true);
  });
});

test('uma construção pronta pode mudar de lugar sem materiais', () => {
  const { session, seen, pick } = setUp([], { buildings: [shedAt(22, 26)] });
  session.open(BagPage.BUILD);
  pick(/Mudar/);
  assert.deepEqual(seen.builds, [{ type: EditRequest.MOVE, id: 'b1' }]);
});

test('o baú guarda e devolve pilhas inteiras', () => {
  const { store, session, view } = setUp([[ItemId.WOOD, 20]], { buildings: [shedAt(22, 26)] });
  session.openChest('b1');
  assert.equal(view().page, BagPage.CHEST);
  const from = store.state.inventory.findIndex((slot) => slot?.itemId === ItemId.WOOD);
  session.choose(from);
  assert.equal(countItem(store.state.inventory, ItemId.WOOD), 0);
  assert.equal(countItem(store.state.homestead.buildings[0].storage, ItemId.WOOD), 20);
  session.choose(24);
  assert.equal(countItem(store.state.inventory, ItemId.WOOD), 20);
});

test('as setas andam pela grade e pela lista sem sair dos limites', () => {
  const { session, view } = setUp();
  session.toggle();
  session.navigate(1);
  assert.equal(view().selected, 6);
  session.turn(1);
  assert.equal(view().selected, 7);
  session.navigate(-1);
  session.navigate(-1);
  assert.equal(view().selected, 19);
  session.open(BagPage.CRAFT);
  session.navigate(-1);
  assert.equal(view().selected, view().options.length - 1);
});

test('o almanaque separa as plantas pela estação e só informa', () => {
  const { session, view, store } = setUp();
  session.open(BagPage.ALMANAC);
  const { state } = store;
  assert.match(view().text, /^Hoje, 1 de primavera: sol durante o dia/);
  const crops = view().options.slice(0, Object.keys(CROPS).length);
  assert.equal(view().options[0].section, 'Boa época agora');
  assert.equal(crops.at(-1).section, 'Crescem devagar agora');
  crops.forEach(({ detail }) => assert.match(detail, /Melhor época.*terra molhada.*colheita prevista/));
  session.choose(2);
  assert.equal(view().selected, 2);
  assert.equal(view().options.at(-1).section, 'Caderno de conhecimentos');
  assert.equal(store.state, state);
});

test('escolher uma semente na mochila mostra época, duração e colheita', () => {
  const { session, view, store } = setUp([[ItemId.TOMATO_SEEDS, 2]]);
  session.toggle();
  assert.equal(view().seed, null);
  session.navigate(0);
  const slot = store.state.inventory.findIndex((stack) => stack?.itemId === ItemId.TOMATO_SEEDS);
  session.choose(slot);
  assert.match(view().seed, /Melhor época: verão · 9h de terra molhada/);
});
