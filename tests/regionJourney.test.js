import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CROPS, CropId, LAST_STAGE } from '../src/domain/crops.js';
import { createGameState } from '../src/domain/gameState.js';
import { countItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { MOISTURE_MS, resolveStage } from '../src/domain/plots.js';
import { passTime } from '../src/domain/time/passTime.js';
import { QuestId, QuestStatus, acceptQuest } from '../src/domain/quests.js';
import { RegionId } from '../src/domain/regions.js';
import { createWorldMap } from '../src/domain/worldMap.js';
import { createFarmingSession } from '../src/farming/farmingSession.js';
import { createGameStore } from '../src/gameStore.js';

const field = { column: 1, row: 0 };
const farm = createWorldMap(['@s']).map;
const road = createWorldMap(['@.']).map;

const enter = (map, store) => {
  const regionId = map === road ? RegionId.ROAD : RegionId.FARM;
  const seen = { plots: [], inventories: 0, results: [] };
  const session = createFarmingSession({
    regionId,
    landscape: { current: map },
    store,
    presenter: {
      renderPlots: (plots) => seen.plots.push(plots),
      renderInventory: () => (seen.inventories += 1),
      showResult: (result) => seen.results.push(result),
    },
  });
  return { session, seen };
};

const plantTurnip = (session) => {
  session.use(field);
  session.selectSlot(2);
  session.use(field);
  session.selectSlot(1);
  session.use(field);
};

test('ida e volta preserva inventário, moedas, missões e cultivo', () => {
  const store = createGameStore(createGameState());
  store.update(acceptQuest(store.state, QuestId.SOUP).state);
  const first = enter(farm, store);
  plantTurnip(first.session);
  first.session.destroy();
  const before = store.state;

  const away = enter(road, store);
  away.session.destroy();
  const back = enter(farm, store);

  assert.equal(store.state.economy, before.economy);
  assert.equal(store.state.inventory, before.inventory);
  assert.equal(store.state.quests[QuestId.SOUP], QuestStatus.ACTIVE);
  assert.equal(back.seen.plots.at(-1).get('1,0').crop.cropId, CropId.TURNIP);
});

test('a plantação continua crescendo enquanto o jogador está em outra região', () => {
  const store = createGameStore(createGameState());
  plantTurnip(enter(farm, store).session);
  enter(road, store);
  store.update(passTime(store.state, MOISTURE_MS));

  const { crop } = store.state.plots.get('1,0');
  assert.equal(crop.growthMs, MOISTURE_MS);
  assert.equal(resolveStage(crop), Math.floor(MOISTURE_MS / CROPS[CropId.TURNIP].stageMs));
});

test('uma planta da fazenda não aparece nem é colhida na mesma posição de outro mapa', () => {
  const store = createGameStore(createGameState());
  const growthMs = CROPS[CropId.TURNIP].stageMs * LAST_STAGE;
  store.update({
    plots: new Map([['1,0', { moistureMs: 0, crop: { cropId: CropId.TURNIP, growthMs } }]]),
  });
  const { session, seen } = enter(road, store);
  session.use(field);

  assert.equal(session.hasCrop(field), false);
  assert.equal(seen.results[0].ok, false);
  assert.equal(countItem(store.state.inventory, ItemId.TURNIP), 0);
});

test('uma região encerrada deixa de desenhar o inventário', () => {
  const store = createGameStore(createGameState());
  const { session, seen } = enter(farm, store);
  const renders = seen.inventories;
  session.destroy();
  store.update({ selectedSlot: 3 });

  assert.equal(seen.inventories, renders);
});
