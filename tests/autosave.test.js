import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { createGameStore } from '../src/gameStore.js';
import { AUTOSAVE_MS, SaveStatus, createAutosave } from '../src/saves/autosave.js';
import { SaveOutcome } from '../src/saves/saveVault.js';

const flush = () => new Promise((resolve) => setImmediate(resolve));

const createScenario = (t, outcomes = []) => {
  mock.timers.enable({ apis: ['setInterval'] });
  const store = createGameStore(createGameState());
  const saved = [];
  const statuses = [];
  const stashed = [];
  let release = null;
  const vault = {
    isHeld: false,
    stash: async (data) => void stashed.push(data),
    async save(data) {
      saved.push(data);
      if (vault.isHeld) await new Promise((resolve) => (release = resolve));
      return outcomes.shift() ?? SaveOutcome.SAVED;
    },
  };
  const autosave = createAutosave({ store });
  autosave.onStatus((status) => statuses.push(status));
  t.after(() => {
    autosave.stop();
    mock.timers.reset();
  });
  return { store, saved, stashed, statuses, vault, autosave, release: () => release() };
};

const earn = (store, balance) => store.update({ economy: { ...store.state.economy, balance } });
const wetPlot = (moistureMs) => new Map([['1,1', { moistureMs, crop: null }]]);

test('antes de começar e depois de parar, nada é gravado', async (t) => {
  const { store, saved, autosave, vault } = createScenario(t);
  earn(store, 1);
  await autosave.save();
  autosave.start(vault);
  await autosave.stop();
  earn(store, 2);
  mock.timers.tick(AUTOSAVE_MS);
  await autosave.save();
  assert.equal(saved.length, 0);
});

test('grava logo após mudanças relevantes', async (t) => {
  const { store, saved, autosave, vault } = createScenario(t);
  autosave.start(vault);
  const { inventory } = store.state;
  const changes = [
    { economy: { ...store.state.economy, balance: 5 } },
    { inventory: [null, ...inventory.slice(1)] },
    { quests: { soup: 'active' } },
    { metNpcs: ['tico'] },
    { plots: wetPlot(0) },
    { plots: wetPlot(9000) },
    { location: { regionId: 'road', column: 1, row: 1, facing: 'up' } },
  ];
  for (const change of changes) {
    store.update(change);
    await flush();
  }
  assert.equal(saved.length, changes.length);
});

test('andar e crescer aos poucos espera a gravação periódica', async (t) => {
  const { store, saved, autosave, vault } = createScenario(t);
  store.update({
    plots: wetPlot(9000),
    location: { regionId: 'farm', column: 1, row: 1, facing: 'up' },
  });
  autosave.start(vault);
  store.update({ plots: wetPlot(8000) });
  store.update({ location: { regionId: 'farm', column: 2, row: 1, facing: 'up' } });
  await flush();
  assert.equal(saved.length, 0);

  mock.timers.tick(AUTOSAVE_MS);
  await flush();
  assert.equal(saved.length, 1);
  assert.equal(saved[0].location.column, 2);
});

test('sem novidades, a gravação periódica não escreve de novo', async (t) => {
  const { saved, autosave, vault } = createScenario(t);
  autosave.start(vault);
  for (let round = 0; round < 3; round += 1) {
    mock.timers.tick(AUTOSAVE_MS);
    await flush();
  }
  assert.equal(saved.length, 1);
});

test('nunca há duas gravações ao mesmo tempo, e a última mudança é preservada', async (t) => {
  const { store, saved, vault, autosave, release } = createScenario(t);
  vault.isHeld = true;
  autosave.start(vault);
  earn(store, 1);
  earn(store, 2);
  earn(store, 3);
  await flush();
  assert.equal(saved.length, 1);

  vault.isHeld = false;
  release();
  await flush();
  assert.deepEqual(saved.map(({ balance }) => balance), [1, 3]);
});

test('uma falha é informada e tentada de novo na próxima gravação periódica', async (t) => {
  const { store, statuses, autosave, vault } = createScenario(t, [SaveOutcome.FAILED]);
  autosave.start(vault);
  earn(store, 9);
  await flush();
  assert.equal(statuses.at(-1), SaveStatus.FAILED);
  mock.timers.tick(AUTOSAVE_MS);
  await flush();
  assert.equal(statuses.at(-1), SaveStatus.SAVED);
});

test('se outra aba assumiu o save, esta para de gravar e avisa', async (t) => {
  const { store, saved, statuses, autosave, vault } = createScenario(t, [SaveOutcome.CONFLICT]);
  autosave.start(vault);
  earn(store, 9);
  await flush();
  earn(store, 10);
  mock.timers.tick(AUTOSAVE_MS);
  await flush();
  assert.equal(saved.length, 1);
  assert.equal(statuses.at(-1), SaveStatus.CONFLICT);
});

test('parar espera a gravação em andamento', async (t) => {
  const { store, vault, autosave, release } = createScenario(t);
  vault.isHeld = true;
  autosave.start(vault);
  earn(store, 1);
  await flush();
  let hasStopped = false;
  const stopping = autosave.stop().then(() => (hasStopped = true));
  await flush();
  assert.equal(hasStopped, false);
  release();
  await stopping;
  assert.equal(hasStopped, true);
});

test('ao ligar, mostra a hora do save carregado ou que está pronto para a primeira gravação', (t) => {
  const { autosave, vault } = createScenario(t);
  autosave.start(vault);
  assert.equal(autosave.status, SaveStatus.READY);
  autosave.start(vault, 1234);
  assert.equal(autosave.status, SaveStatus.SAVED);
  assert.equal(autosave.savedAt, 1234);
});

test('ao sair, guarda o último instante só se algo mudou e se o salvamento está ligado', async (t) => {
  const { store, saved, stashed, autosave, vault } = createScenario(t);
  await autosave.leave();
  assert.equal(stashed.length, 0);

  autosave.start(vault);
  earn(store, 9);
  await flush();
  await autosave.leave();
  assert.equal(stashed.length, 0);

  store.update({ selectedSlot: 5 });
  await autosave.leave();
  assert.equal(stashed[0].selectedSlot, 5);
  assert.equal(saved.at(-1).selectedSlot, 5);
});

test('ao trocar de slot, só o novo destino recebe gravações', async (t) => {
  const { store, saved, vault, autosave } = createScenario(t);
  const other = { saved: [], save: async (data) => (other.saved.push(data), SaveOutcome.SAVED) };
  autosave.start(vault);
  earn(store, 1);
  await flush();
  await autosave.stop();
  assert.equal(autosave.status, SaveStatus.OFF);
  autosave.start(other);
  earn(store, 2);
  mock.timers.tick(AUTOSAVE_MS);
  await flush();

  assert.deepEqual(saved.map(({ balance }) => balance), [1]);
  assert.deepEqual(other.saved.map(({ balance }) => balance), [2]);
});

test('o mesmo conteúdo é gravado de novo quando o destino muda', async (t) => {
  const { saved, vault, autosave } = createScenario(t);
  autosave.start(vault);
  await autosave.save();
  await autosave.stop();
  autosave.start(vault);
  await autosave.save();
  assert.equal(saved.length, 2);
});

test('descansar ou comer grava na hora; cansar espera a gravação periódica', async (t) => {
  const { store, saved, autosave, vault } = createScenario(t);
  store.update({ stamina: 50 });
  autosave.start(vault);
  store.update({ stamina: 40 });
  await flush();
  assert.equal(saved.length, 0);
  store.update({ stamina: 60 });
  await flush();
  assert.equal(saved.length, 1);
  assert.equal(saved[0].stamina, 60);
});
