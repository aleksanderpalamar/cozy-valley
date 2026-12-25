import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SaveChoice } from '../src/saves/saveMessages.js';
import { SlotId } from '../src/saves/slots.js';
import { createSlotScenario, dataWith, erase, footer, pick } from './support/slotScenario.js';

const { FIRST, SECOND, THIRD } = SlotId;
const cardsOf = ({ slots }) => slots.map(({ slotId, isEnabled, canErase }) => [slotId, isEnabled, canErase]);

test('continuar mostra três slots e só habilita os ocupados', async (t) => {
  const { games, asked } = await createSlotScenario(t, { [SECOND]: 145 });
  assert.equal(await games.continueGame(), null);
  assert.deepEqual(cardsOf(asked[0]), [
    [FIRST, false, false],
    [SECOND, true, true],
    [THIRD, false, false],
  ]);
  const [empty, occupied] = asked[0].slots;
  assert.equal(empty.title, 'Vazio');
  assert.equal(occupied.title, 'Raposinha');
  assert.match(occupied.details.join(' '), /Vila de Flora-Lume.*\d{2}\/\d{2}\/\d{4}.*\d{2}:\d{2}.*145 moedas/);
});

test('novo jogo em slot vazio não pede confirmação', async (t) => {
  const { games, script, asked, balanceOf } = await createSlotScenario(t, { [FIRST]: 10 });
  script.push(pick(THIRD), SaveChoice.START);
  assert.notEqual(await games.startNew(), null);
  assert.equal(asked.length, 2);
  assert.equal(balanceOf(THIRD), 30);
  assert.equal(balanceOf(FIRST), 10);
});

test('novo jogo em slot ocupado só substitui depois de confirmar', async (t) => {
  const { games, script, balanceOf } = await createSlotScenario(t, { [FIRST]: 10 });
  script.push(pick(FIRST), SaveChoice.START, SaveChoice.CLOSE);
  assert.equal(await games.startNew(), null);
  assert.equal(balanceOf(FIRST), 10);

  script.push(pick(FIRST), SaveChoice.START, SaveChoice.REPLACE);
  assert.notEqual(await games.startNew(), null);
  assert.equal(balanceOf(FIRST), 30);
});

test('salvar no slot atual é direto; sobrescrever outro exige confirmação', async (t) => {
  const { games, session, script, asked, balanceOf, earn } = await createSlotScenario(t, {
    [FIRST]: 10,
    [SECOND]: 20,
  });
  await session.resume(FIRST);
  earn(11);
  script.push(pick(FIRST));
  assert.equal(await games.saveNow(), true);
  assert.equal(asked.length, 1);

  script.push(pick(SECOND), SaveChoice.CLOSE);
  assert.equal(await games.saveNow(), false);
  assert.equal(balanceOf(SECOND), 20);

  script.push(pick(SECOND), SaveChoice.REPLACE);
  assert.equal(await games.saveNow(), true);
  assert.equal(balanceOf(SECOND), 11);
  assert.equal(session.activeSlotId, SECOND);
});

test('excluir pede confirmação e depois mostra o slot vazio', async (t) => {
  const { games, script, asked, balanceOf } = await createSlotScenario(t, { [FIRST]: 10 });
  script.push(erase(FIRST), SaveChoice.CLOSE, erase(FIRST), SaveChoice.ERASE);
  assert.equal(await games.continueGame(), null);
  assert.equal(balanceOf(FIRST), null);
  assert.equal(asked.at(-1).slots[0].title, 'Vazio');
});

test('slot danificado é sinalizado, permite baixar os dados e não é alterado', async (t) => {
  const { games, database, script, asked, downloads, recordsOf } = await createSlotScenario(t);
  database.slot(FIRST).slots.current = { format: 'x', lixo: true };
  const before = recordsOf(FIRST);
  script.push(pick(FIRST), SaveChoice.DOWNLOAD_RAW);
  assert.equal(await games.continueGame(), null);
  assert.equal(asked[0].slots[0].isEnabled, true);
  assert.deepEqual(downloads[0].save, before.current);
  assert.deepEqual(recordsOf(FIRST), before);
});

test('com o armazenamento inacessível, dá para tentar de novo ou jogar sem salvar', async (t) => {
  const { games, session, database, script } = await createSlotScenario(t);
  database.slot(SECOND).failure = new Error('disco');
  script.push(SaveChoice.RETRY, SaveChoice.PLAY_UNSAVED, SaveChoice.START);
  assert.notEqual(await games.startNew(), null);
  assert.equal(session.activeSlotId, null);
  assert.equal(session.isPlaying, true);
});

const exportFrom = async (t, slotId, balance) => {
  const scenario = await createSlotScenario(t, { [slotId]: balance });
  scenario.script.push(pick(slotId));
  await scenario.backups.exportBackup();
  return scenario.downloads[0];
};

test('exporta o slot escolhido e importa no destino escolhido', async (t) => {
  const { name, save } = await exportFrom(t, SECOND, 222);
  assert.match(name, /^cozy-valley-slot-2-/);

  const { backups, files, script, asked, balanceOf } = await createSlotScenario(t, { [FIRST]: 10 });
  files.picked = JSON.stringify(save);
  script.push(pick(THIRD));
  assert.equal(await backups.importBackup(), THIRD);
  assert.equal(asked.length, 1);
  assert.equal(balanceOf(THIRD), 222);
  assert.equal(balanceOf(FIRST), 10);
});

test('importar em slot ocupado exige confirmação', async (t) => {
  const { save } = await exportFrom(t, SECOND, 222);
  const { backups, files, script, balanceOf } = await createSlotScenario(t, { [FIRST]: 10 });
  files.picked = JSON.stringify(save);
  script.push(pick(FIRST), SaveChoice.CLOSE);
  assert.equal(await backups.importBackup(), null);
  assert.equal(balanceOf(FIRST), 10);
  script.push(pick(FIRST), SaveChoice.REPLACE);
  assert.equal(await backups.importBackup(), FIRST);
  assert.equal(balanceOf(FIRST), 222);
});

test('backup inválido é recusado antes de perguntar o destino', async (t) => {
  const { save } = await exportFrom(t, SECOND, 222);
  const tampered = JSON.stringify({ ...save, data: dataWith(999) });
  for (const picked of ['', 'não é json', '{}', 'null', '{"erased":true}', tampered]) {
    const { backups, files, script, asked } = await createSlotScenario(t);
    files.picked = picked;
    script.push(SaveChoice.CLOSE, pick(FIRST));
    assert.equal(await backups.importBackup(), null);
    assert.equal(asked.length, 1);
  }
});

test('desistir de escolher o arquivo não pergunta nada', async (t) => {
  const { backups, asked } = await createSlotScenario(t);
  assert.equal(await backups.importBackup(), null);
  assert.equal(asked.length, 0);
});

test('uma partida sem slot também pode ser exportada', async (t) => {
  const { backups, session, script, downloads, earn } = await createSlotScenario(t);
  session.playUnsaved();
  earn(64);
  script.push(footer(SaveChoice.EXPORT_CURRENT));
  await backups.exportBackup();
  assert.equal(downloads[0].save.data.balance, 64);
});
