import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SaveStatus } from '../src/saves/autosave.js';
import { LoadStatus } from '../src/saves/loadResult.js';
import { SaveChoice } from '../src/saves/saveMessages.js';
import { SaveOutcome, createSaveVault } from '../src/saves/saveVault.js';
import { SlotId } from '../src/saves/slots.js';
import { createMemoryStorage } from './support/saveFixtures.js';
import { createSlotScenario, dataWith as slotData, erase, pick } from './support/slotScenario.js';
import { codec, corrupted, createVault, dataWith, sealed } from './support/vaultScenario.js';

const { FIRST, SECOND, THIRD } = SlotId;

test('dados impossíveis nunca chegam ao disco', async () => {
  const { storage, vault } = createVault({ current: sealed(10, 1), previous: sealed(9, 0) });
  await vault.load();
  const before = structuredClone(storage.slots);
  for (const balance of [-1, NaN, 1.5, '10']) {
    assert.equal(await vault.save(dataWith(balance)), SaveOutcome.INVALID);
    assert.equal(await vault.replace(dataWith(balance)), SaveOutcome.INVALID);
    await vault.stash(dataWith(balance));
  }
  assert.deepEqual(storage.slots, before);
  assert.equal(await vault.save(dataWith(11)), SaveOutcome.SAVED);
});

test('o save danificado fica guardado à parte enquanto a partida segue', async () => {
  const damaged = corrupted(sealed(20, 2));
  const { storage, vault } = createVault({ current: damaged, previous: sealed(10, 1) });
  const loaded = await vault.load();
  assert.equal(loaded.status, LoadStatus.RECOVERED);
  assert.deepEqual(loaded.damaged, damaged);
  await vault.save(dataWith(11));
  await vault.save(dataWith(12));
  await vault.save(dataWith(13));
  assert.deepEqual(storage.slots.damaged, damaged);
  assert.equal(storage.slots.previous.data.balance, 12);
});

test('substituir ou excluir exige que o slot ainda seja o que foi mostrado', async () => {
  const storage = createMemoryStorage({ current: sealed(10, 1) });
  const mine = createSaveVault({ storage, codec });
  const other = createSaveVault({ storage, codec });
  await mine.peek();
  await other.load();
  await other.save(dataWith(50));
  assert.equal(await mine.replace(dataWith(1)), SaveOutcome.CONFLICT);
  assert.equal(await mine.erase(), SaveOutcome.CONFLICT);
  assert.equal(storage.slots.current.data.balance, 50);
  await mine.peek();
  assert.equal(await mine.replace(dataWith(1)), SaveOutcome.SAVED);
  assert.equal(storage.slots.previous.data.balance, 50);
});

test('uma partida que ficou inconsistente não apaga o último save bom', async (t) => {
  const { session, autosave, recordsOf, earn } = await createSlotScenario(t, { [FIRST]: 10 });
  await session.resume(FIRST);
  const before = recordsOf(FIRST);
  earn(-5);
  await autosave.save();
  assert.equal(autosave.status, SaveStatus.INVALID);
  await autosave.leave();
  assert.deepEqual(recordsOf(FIRST), before);
  earn(12);
  await autosave.save();
  assert.equal(autosave.status, SaveStatus.SAVED);
});

const createDamagedSlot = async (t) => {
  const scenario = await createSlotScenario(t, { [FIRST]: 20, [THIRD]: 7 });
  await scenario.shelf.vaultOf(FIRST).replace(slotData(25));
  scenario.database.slot(FIRST).slots.current.data.balance = 9999;
  return scenario;
};

test('a recuperação é oferecida, não imposta, e nada muda até a escolha', async (t) => {
  const { games, script, asked, downloads, recordsOf, session, store } = await createDamagedSlot(t);
  const before = recordsOf(FIRST);
  const others = recordsOf(THIRD);
  script.push(pick(FIRST), SaveChoice.CLOSE, pick(FIRST), SaveChoice.DOWNLOAD_RAW);
  assert.equal(await games.continueGame(), null);
  assert.deepEqual(recordsOf(FIRST), before);
  assert.equal(downloads[0].save.data.balance, 9999);
  assert.match(asked[0].slots[0].details.join(' '), /danificado/);
  assert.match(asked[1].text, /20 moedas/);

  script.push(pick(FIRST), SaveChoice.RECOVER);
  assert.notEqual(await games.continueGame(), null);
  assert.equal(session.activeSlotId, FIRST);
  assert.equal(store.state.economy.balance, 20);
  assert.deepEqual(recordsOf(THIRD), others);
});

test('depois de recuperar, o original danificado ainda pode ser baixado', async (t) => {
  const { backups, session, autosave, script, downloads, earn } = await createDamagedSlot(t);
  await session.resume(FIRST);
  earn(21);
  await autosave.save();
  script.push(pick(FIRST), SaveChoice.DOWNLOAD_RAW, pick(FIRST), SaveChoice.EXPORT, pick(FIRST));
  await backups.exportBackup();
  await backups.exportBackup();
  await backups.exportBackup();
  assert.deepEqual(downloads.map(({ save }) => save.data.balance), [9999, 21]);
});

test('excluir a pedido leva também a cópia danificada', async (t) => {
  const { games, script, recordsOf } = await createDamagedSlot(t);
  script.push(erase(FIRST), SaveChoice.ERASE);
  await games.continueGame();
  assert.equal(JSON.stringify(recordsOf(FIRST)).includes('9999'), false);
});

test('cada problema de backup tem a própria explicação e nada é gravado', async (t) => {
  const { backups, files, asked, database } = await createSlotScenario(t);
  const impossible = codec.seal({ data: dataWith(-1), revision: 1, savedAt: 1 });
  const nested = `${'['.repeat(100_000)}${']'.repeat(100_000)}`;
  const picks = [
    [JSON.stringify(impossible), /regras do jogo/],
    [JSON.stringify({ ...sealed(1, 1), version: 99 }), /versão mais nova/],
    [JSON.stringify({ ...sealed(1, 1), data: 'x' }), /danificado/],
    [`{"format":"cozy-valley-save","version":9,"data":${nested}}`, /danificado/],
  ];
  for (const [text, expected] of picks) {
    files.picked = text;
    assert.equal(await backups.importBackup(), null);
    assert.match(asked.at(-1).text, expected);
  }
  assert.equal(database.slot(SECOND).writes, 0);
});
