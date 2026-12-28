import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEconomy } from '../src/domain/commerce.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { SpeciesId } from '../src/domain/livestock.js';
import { NpcId } from '../src/domain/npcs.js';
import { QuestId, QuestStatus, resolveQuestStatus } from '../src/domain/quests.js';
import { RECIPES } from '../src/domain/recipes.js';
import { RegionId } from '../src/domain/regions.js';
import { StructureKind } from '../src/domain/structures.js';
import { createVillageSession } from '../src/village/villageSession.js';
import { atTime } from '../src/domain/time/timeConfig.js';
import { createLandscape } from '../src/world/landscape.js';
import {
  createStockedStore,
  farmMap,
  shedAt,
  withBuildings,
} from './support/homesteadScenario.js';

const coop = { ...shedAt(31, 26), buildingId: 'b2', kind: StructureKind.COOP, storage: [] };
const hen = {
  animalId: 'a1',
  speciesId: SpeciesId.HEN,
  name: 'Pipoca',
  homeId: 'b2',
  fedMs: 0,
  hasProduct: false,
};
const farmWithHen = { homestead: { buildings: [coop], animals: [hen], lastId: 2 } };

const openShop = (store) => {
  const panels = [];
  const session = createVillageSession({
    store,
    presenter: {
      renderPanel: (panel) => panels.push(panel),
      showQuestChange: () => {},
      showFacts: () => {},
    },
  });
  const pick = (pattern) =>
    session.choose(panels.at(-1).options.findIndex(({ label }) => pattern.test(label)));
  store.update({
    metNpcs: [NpcId.BENTO],
    economy: { ...store.state.economy, balance: 200 },
  });
  session.talk(NpcId.BENTO);
  pick(/mercadorias/);
  return { pick, text: () => panels.at(-1).text };
};

test('comprar para revender ou fabricar para revender nunca gera moedas do nada', () => {
  const { buyPrices, sellPrices } = createEconomy();
  Object.keys(buyPrices).forEach((itemId) =>
    assert.ok(buyPrices[itemId] > (sellPrices[itemId] ?? 0), itemId),
  );
  Object.values(RECIPES).forEach(({ product, ingredients }) => {
    if (ingredients.some(({ itemId }) => buyPrices[itemId] === undefined)) return;
    const cost = ingredients.reduce((sum, part) => sum + buyPrices[part.itemId] * part.quantity, 0);
    assert.ok(cost >= (sellPrices[product.itemId] ?? 0) * product.quantity, product.itemId);
  });
});

const buy = (shop, pattern) => {
  shop.pick(pattern);
  shop.pick(/^Comprar$/);
};

test('o Bento só entrega a galinha quando há vaga no galinheiro', () => {
  const store = createStockedStore([], { clock: { day: 1, minutes: atTime(10) } });
  const shop = openShop(store);
  shop.pick(/^Galinha/);
  assert.equal(store.state.homestead.animals.length, 0);
  assert.equal(store.state.economy.balance, 200);

  store.update(withBuildings([coop]));
  buy(shop, /^Galinha/);
  assert.equal(store.state.homestead.animals.length, 1);
  assert.equal(store.state.homestead.animals[0].homeId, 'b2');
  assert.equal(store.state.economy.balance, 110);
  assert.match(shop.text(), /galinheiro/);
});

test('dá para comprar uma ferramenta reserva, e o cantil só uma vez', () => {
  const store = createStockedStore([], { clock: { day: 1, minutes: atTime(10) } });
  const shop = openShop(store);
  buy(shop, /^Enxada/);
  buy(shop, /^Enxada/);
  assert.equal(countItem(store.state.inventory, ItemId.HOE), 3);
  assert.equal(store.state.economy.balance, 100);
  buy(shop, /^Cantil/);
  shop.pick(/^Cantil/);
  assert.equal(countItem(store.state.inventory, ItemId.CANTEEN), 1);
  assert.equal(store.state.economy.balance, 55);
});

test('o bolo da Amora depende da sopa e de ter uma galinha', () => {
  const soup = { quests: { [QuestId.SOUP]: QuestStatus.COMPLETED } };
  const statusOf = (changes) =>
    resolveQuestStatus(createStockedStore([], changes).state, QuestId.CAKE);
  assert.equal(statusOf(soup), QuestStatus.LOCKED);
  assert.equal(statusOf(farmWithHen), QuestStatus.LOCKED);
  assert.equal(statusOf({ ...soup, ...farmWithHen }), QuestStatus.AVAILABLE);
});

test('o Pingo pede peixes a quem terminou o colar e leva a vara', () => {
  const necklace = { quests: { [QuestId.NECKLACE]: QuestStatus.COMPLETED } };
  const statusOf = (stacks) =>
    resolveQuestStatus(createStockedStore(stacks, necklace).state, QuestId.CATCH);
  assert.equal(statusOf([]), QuestStatus.LOCKED);
  assert.equal(statusOf([[ItemId.FISHING_ROD, 1]]), QuestStatus.AVAILABLE);
});

test('a paisagem avisa uma vez por mudança', () => {
  const store = createStockedStore([]);
  const landscape = createLandscape({ regionId: RegionId.FARM, map: farmMap, store });
  const seen = [];
  landscape.onChange((map) => seen.push(map));

  landscape.refresh();
  assert.equal(seen.length, 0);

  store.update({ land: { cleared: { 'farm:18,13': null } } });
  landscape.refresh();
  landscape.refresh();
  assert.equal(seen.length, 1);
  assert.equal(farmMap.solid[13][18], true);
  assert.equal(landscape.current.solid[13][18], false);
});
