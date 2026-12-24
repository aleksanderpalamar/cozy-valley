import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SaveChoice } from '../src/saves/saveMessages.js';
import { createSaveMenu } from '../src/saves/saveMenu.js';
import { SlotId } from '../src/saves/slots.js';
import { createSlotScenario, dataWith, pick } from './support/slotScenario.js';

const { FIRST, SECOND } = SlotId;

const createScenario = async (t) => {
  const scenario = await createSlotScenario(t, { [FIRST]: 10 });
  const visits = [];
  const menu = createSaveMenu({
    ...scenario,
    onRestart: (trip) => visits.push(trip.regionId),
    onLeave: () => visits.push('menu inicial'),
  });
  await scenario.session.resume(FIRST);
  return { ...scenario, menu, visits };
};

const exportedWith = (scenario, balance) => {
  scenario.backup.exportSave({ data: dataWith(balance), savedAt: 5 }, FIRST);
  return JSON.stringify(scenario.downloads.pop().save);
};

test('voltar ao menu inicial grava a partida antes de sair', async (t) => {
  const { menu, script, visits, balanceOf, earn, session } = await createScenario(t);
  earn(44);
  script.push(SaveChoice.TITLE);
  await menu.open();
  assert.equal(balanceOf(FIRST), 44);
  assert.deepEqual(visits, ['menu inicial']);
  assert.equal(session.isPlaying, false);
});

test('com alterações não salvas, só sai depois de escolher', async (t) => {
  const { menu, script, visits, database, balanceOf, earn, session } = await createScenario(t);
  database.slot(FIRST).failure = new Error('cheio');
  const failSlotReads = () => (database.slot(FIRST).failure = null);
  earn(44);
  script.push(SaveChoice.TITLE, SaveChoice.CLOSE);
  await menu.open();
  assert.deepEqual(visits, []);
  assert.equal(session.isPlaying, true);

  failSlotReads();
  await session.erase(FIRST);
  script.push(SaveChoice.TITLE, SaveChoice.SAVE, pick(SECOND));
  await menu.open();
  assert.deepEqual(visits, ['menu inicial']);
  assert.equal(balanceOf(SECOND), 44);
});

test('sair sem salvar é possível, mas só por escolha explícita', async (t) => {
  const { menu, script, visits, session, balanceOf, earn } = await createScenario(t);
  await session.erase(FIRST);
  earn(44);
  script.push(SaveChoice.TITLE, SaveChoice.LEAVE);
  await menu.open();
  assert.deepEqual(visits, ['menu inicial']);
  assert.equal(balanceOf(FIRST), null);
});

test('importar no slot ativo reabre a partida; em outro slot, o jogo segue', async (t) => {
  const scenario = await createScenario(t);
  const { menu, script, visits, files, store, balanceOf } = scenario;
  files.picked = exportedWith(scenario, 90);
  script.push(SaveChoice.IMPORT, pick(SECOND));
  await menu.open();
  assert.deepEqual(visits, []);
  assert.equal(store.state.economy.balance, 10);
  assert.equal(balanceOf(SECOND), 90);

  script.push(SaveChoice.IMPORT, pick(FIRST), SaveChoice.REPLACE);
  await menu.open();
  assert.equal(visits.length, 1);
  assert.equal(store.state.economy.balance, 90);
});

test('abrir duas vezes não empilha menus', async (t) => {
  const { menu, asked } = await createScenario(t);
  await Promise.all([menu.open(), menu.open()]);
  assert.equal(asked.length, 1);
});
