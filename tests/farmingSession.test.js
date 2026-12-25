import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CROPS, CropId, LAST_STAGE } from '../src/domain/crops.js';
import { FailureReason } from '../src/domain/failureReason.js';
import { FarmAction } from '../src/domain/farmActions.js';
import { countItem } from '../src/domain/inventory.js';
import { createGameState } from '../src/domain/gameState.js';
import { ItemId } from '../src/domain/items.js';
import { MOISTURE_MS, resolveStage } from '../src/domain/plots.js';
import { passTime } from '../src/domain/time/passTime.js';
import { createWorldMap } from '../src/domain/worldMap.js';
import { createFarmingSession } from '../src/farming/farmingSession.js';
import { createGameStore } from '../src/gameStore.js';

const field = { column: 1, row: 0 };

const startSession = () => {
  const seen = { plots: [], inventories: [], results: [] };
  const { map } = createWorldMap(['@sk']);
  const store = createGameStore(createGameState());
  const session = createFarmingSession({
    store,
    landscape: { current: map },
    presenter: {
      renderPlots: (plots) => seen.plots.push(plots),
      renderInventory: (inventory, selectedSlot) => seen.inventories.push({ inventory, selectedSlot }),
      showResult: (result) => seen.results.push(result),
    },
  });
  const selectItem = (itemId) =>
    session.selectSlot(seen.inventories.at(-1).inventory.findIndex((slot) => slot?.itemId === itemId));
  const wait = (gameTime) => store.update(passTime(store.state, gameTime));
  return { session, seen, selectItem, wait };
};

test('começa mostrando ferramentas e sementes, com a enxada selecionada', () => {
  const { seen } = startSession();
  const [{ inventory, selectedSlot }] = seen.inventories;

  assert.equal(inventory[selectedSlot].itemId, ItemId.HOE);
  assert.equal(countItem(inventory, ItemId.WATERING_CAN), 1);
  assert.ok(countItem(inventory, ItemId.TURNIP_SEEDS) > 0);
});

test('ciclo completo: arar, plantar, regar, crescer e colher', () => {
  const { session, seen, selectItem, wait } = startSession();
  const seedsBefore = countItem(seen.inventories.at(-1).inventory, ItemId.TURNIP_SEEDS);

  session.use(field);
  selectItem(ItemId.TURNIP_SEEDS);
  session.use(field);
  selectItem(ItemId.WATERING_CAN);
  const growthNeeded = CROPS[CropId.TURNIP].stageMs * LAST_STAGE;
  for (let grown = 0; grown < growthNeeded; grown += MOISTURE_MS) {
    session.use(field);
    wait(MOISTURE_MS);
  }
  assert.equal(resolveStage(seen.plots.at(-1).get('1,0').crop), LAST_STAGE);
  session.use(field);

  const { inventory } = seen.inventories.at(-1);
  assert.ok(seen.results.every(({ ok }) => ok));
  assert.equal(seen.results.at(-1).action, FarmAction.HARVEST);
  assert.equal(countItem(inventory, ItemId.TURNIP), 1);
  assert.equal(countItem(inventory, ItemId.TURNIP_SEEDS), seedsBefore - 1);
});

test('uma ação inválida é informada e não muda o estado', () => {
  const { session, seen } = startSession();
  const renders = seen.plots.length;

  session.use({ column: 0, row: 0 });
  session.use({ column: 2, row: 0 });

  assert.deepEqual(seen.results.map(({ reason }) => reason), [
    FailureReason.NOT_FARMLAND,
    FailureReason.NOT_FARMLAND,
  ]);
  assert.equal(seen.plots.length, renders);
});

test('a prévia diz se a ação é possível sem executá-la', () => {
  const { session, seen } = startSession();

  assert.equal(session.canUse(field), true);
  assert.equal(session.canUse({ column: 0, row: 0 }), false);
  assert.equal(seen.results.length, 0);
});

test('ignora a seleção de um espaço inexistente', () => {
  const { session, seen } = startSession();
  session.selectSlot(99);
  session.selectSlot(-1);

  assert.equal(seen.inventories.length, 1);
});

test('o tempo só redesenha o canteiro quando algo muda na tela', () => {
  const { session, seen, wait } = startSession();
  session.use(field);
  const renders = seen.plots.length;
  wait(16);

  assert.equal(seen.plots.length, renders);
});

test('informa se há uma planta no alvo', () => {
  const { session, selectItem } = startSession();
  session.use(field);
  assert.equal(session.hasCrop(field), false);

  selectItem(ItemId.TURNIP_SEEDS);
  session.use(field);
  assert.equal(session.hasCrop(field), true);
});
