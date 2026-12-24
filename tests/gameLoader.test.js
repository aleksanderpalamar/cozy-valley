import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { RegionId } from '../src/domain/regions.js';
import { createGameStore } from '../src/gameStore.js';
import { createGameLoader } from '../src/saves/gameLoader.js';
import { LoadStatus } from '../src/saves/loadResult.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { SaveChoice } from '../src/saves/saveMessages.js';
import { createAdvancedState } from './support/saveFixtures.js';

const save = { data: captureSaveData(createAdvancedState()) };

const createScenario = (results, choices = []) => {
  const store = createGameStore(createGameState());
  const calls = { started: 0, imported: 0, downloaded: [], asked: [] };
  const loader = createGameLoader({
    store,
    vault: { load: async () => results.shift() },
    autosave: { start: () => (calls.started += 1) },
    dialog: { ask: async (content) => (calls.asked.push(content), choices.shift() ?? null) },
    backup: { downloadRaw: (raw) => calls.downloaded.push(raw) },
    importBackup: async () => Boolean((calls.imported += 1)),
  });
  return { store, calls, loader };
};

test('partida nova começa na fazenda, já com o salvamento ligado', async () => {
  const { loader, calls } = createScenario([{ status: LoadStatus.EMPTY }]);
  const trip = await loader.resume();
  assert.equal(trip.regionId, RegionId.FARM);
  assert.equal(trip.resumeAt, null);
  assert.equal(calls.started, 1);
});

test('partida salva volta à região e à posição, com o estado inteiro', async () => {
  for (const status of [LoadStatus.LOADED, LoadStatus.RECOVERED]) {
    const { loader, store, calls } = createScenario([{ status, save }]);
    const trip = await loader.resume();
    assert.equal(trip.regionId, RegionId.VILLAGE);
    assert.deepEqual(trip.resumeAt, createAdvancedState().location);
    assert.deepEqual(store.state, createAdvancedState());
    assert.equal(calls.started, 1);
  }
});

test('save danificado só dá lugar a uma partida nova após dupla confirmação', async () => {
  const damaged = { status: LoadStatus.DAMAGED, raw: 'bruto' };
  const { loader, calls } = createScenario(
    [damaged, damaged, damaged],
    [null, SaveChoice.START_OVER, null, SaveChoice.START_OVER, SaveChoice.START_OVER],
  );
  const trip = await loader.resume();
  assert.equal(trip.regionId, RegionId.FARM);
  assert.equal(calls.asked.length, 5);
  assert.equal(calls.started, 1);
});

test('é possível baixar os dados brutos e importar um backup antes de decidir', async () => {
  const newer = { status: LoadStatus.NEWER_VERSION, raw: 'bruto' };
  const { loader, calls } = createScenario(
    [newer, newer, { status: LoadStatus.LOADED, save }],
    [SaveChoice.DOWNLOAD_RAW, SaveChoice.IMPORT],
  );
  const trip = await loader.resume();
  assert.deepEqual(calls.downloaded, ['bruto']);
  assert.equal(calls.imported, 1);
  assert.equal(trip.regionId, RegionId.VILLAGE);
});

test('com o armazenamento inacessível, dá para tentar de novo ou jogar sem gravar', async () => {
  const unreadable = { status: LoadStatus.UNREADABLE };
  const { loader, calls } = createScenario(
    [unreadable, unreadable],
    [SaveChoice.RETRY, SaveChoice.PLAY_UNSAVED],
  );
  const trip = await loader.resume();
  assert.equal(trip.regionId, RegionId.FARM);
  assert.equal(calls.started, 0);
});
