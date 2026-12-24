import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LoadStatus } from '../src/saves/loadResult.js';
import { captureSaveData } from '../src/saves/saveData.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { SaveOutcome, createSaveVault } from '../src/saves/saveVault.js';
import { createAdvancedState, createMemoryStorage } from './support/saveFixtures.js';

const codec = createSaveCodec();
const dataWith = (balance) => ({ ...captureSaveData(createAdvancedState()), balance });
const sealed = (balance, revision) =>
  codec.seal({ data: dataWith(balance), revision, savedAt: revision });
const corrupted = (save) => ({ ...save, checksum: 'quebrado' });
const createVault = (records) => {
  const storage = createMemoryStorage(records);
  return { storage, vault: createSaveVault({ storage, codec, reportError: () => {} }) };
};

test('sem nada gravado, a partida é nova', async () => {
  assert.equal((await createVault().vault.load()).status, LoadStatus.EMPTY);
});

test('cada gravação guarda a anterior como cópia e avança a revisão', async () => {
  const { storage, vault } = createVault();
  await vault.load();
  for (const balance of [10, 20, 30]) {
    assert.equal(await vault.save(dataWith(balance)), SaveOutcome.SAVED);
  }
  assert.equal(storage.slots.current.data.balance, 30);
  assert.equal(storage.slots.current.revision, 3);
  assert.equal(storage.slots.previous.data.balance, 20);
});

test('com o save atual corrompido, recupera a cópia anterior e não a perde ao gravar', async () => {
  const previous = sealed(20, 2);
  const { storage, vault } = createVault({ current: corrupted(sealed(30, 3)), previous });
  const loaded = await vault.load();
  assert.equal(loaded.status, LoadStatus.RECOVERED);
  assert.equal(loaded.save.data.balance, 20);

  await vault.save(dataWith(21));
  assert.deepEqual(storage.slots.previous, previous);
  assert.equal(storage.slots.current.data.balance, 21);
  assert.equal(storage.slots.current.revision, 4);
});

test('recupera a cópia anterior quando o save atual sumiu', async () => {
  const { vault } = createVault({ previous: sealed(20, 2) });
  assert.equal((await vault.load()).status, LoadStatus.RECOVERED);
});

test('sem nenhuma cópia legível, informa o dano e devolve o registro bruto', async () => {
  const current = corrupted(sealed(30, 3));
  const { vault } = createVault({ current, previous: corrupted(sealed(20, 2)) });
  const loaded = await vault.load();
  assert.equal(loaded.status, LoadStatus.DAMAGED);
  assert.deepEqual(loaded.raw, current);
});

test('save de versão mais nova não é trocado pela cópia anterior', async () => {
  const current = { ...sealed(30, 3), version: 999 };
  const { vault } = createVault({ current, previous: sealed(20, 2) });
  const loaded = await vault.load();
  assert.equal(loaded.status, LoadStatus.NEWER_VERSION);
  assert.deepEqual(loaded.raw, current);
});

test('cópia anterior de versão mais nova também é protegida', async () => {
  const previous = { ...sealed(20, 2), version: 999 };
  const { vault } = createVault({ current: corrupted(sealed(30, 3)), previous });
  const loaded = await vault.load();
  assert.equal(loaded.status, LoadStatus.NEWER_VERSION);
  assert.deepEqual(loaded.raw, previous);
});

test('falha de leitura não é confundida com partida nova', async () => {
  const { storage, vault } = createVault({ current: sealed(30, 3) });
  storage.failure = new Error('disco');
  assert.equal((await vault.load()).status, LoadStatus.UNREADABLE);
});

test('duas abas: quem ficou para trás não sobrescreve o progresso mais novo', async () => {
  const storage = createMemoryStorage({ current: sealed(10, 1) });
  const first = createSaveVault({ storage, codec, reportError: () => {} });
  const second = createSaveVault({ storage, codec, reportError: () => {} });
  await first.load();
  await second.load();

  assert.equal(await second.save(dataWith(50)), SaveOutcome.SAVED);
  assert.equal(await first.save(dataWith(5)), SaveOutcome.CONFLICT);
  assert.equal(storage.slots.current.data.balance, 50);
});

test('sem ter lido o armazenamento, nunca sobrescreve um save existente', async () => {
  const { storage, vault } = createVault({ current: sealed(10, 1) });
  assert.equal(await vault.save(dataWith(0)), SaveOutcome.CONFLICT);
  assert.equal(storage.slots.current.data.balance, 10);
});

test('falha de gravação é informada e a próxima tentativa funciona', async () => {
  const { storage, vault } = createVault();
  await vault.load();
  storage.failure = new Error('sem espaço');
  assert.equal(await vault.save(dataWith(1)), SaveOutcome.FAILED);
  storage.failure = null;
  assert.equal(await vault.save(dataWith(1)), SaveOutcome.SAVED);
});

test('importar substitui o save atual, guarda o anterior e segue gravando', async () => {
  const { storage, vault } = createVault({ current: sealed(10, 4) });
  assert.equal(await vault.replace(dataWith(77)), SaveOutcome.SAVED);
  assert.equal(storage.slots.current.data.balance, 77);
  assert.equal(storage.slots.current.revision, 5);
  assert.equal(storage.slots.previous.data.balance, 10);
  assert.equal(await vault.save(dataWith(78)), SaveOutcome.SAVED);
});

test('a gravação de despedida é retomada sem tocar no save que já existia', async () => {
  const current = sealed(10, 1);
  const { storage, vault } = createVault({ current });
  await vault.load();
  await vault.stash(dataWith(11));
  assert.deepEqual(storage.slots.current, current);

  const reopened = createSaveVault({ storage, codec });
  const loaded = await reopened.load();
  assert.equal(loaded.status, LoadStatus.LOADED);
  assert.equal(loaded.save.data.balance, 11);
  assert.equal(await reopened.save(dataWith(12)), SaveOutcome.SAVED);
  assert.equal((await reopened.load()).save.data.balance, 12);
});

test('a despedida também vale para a primeira partida, ainda sem nenhum save', async () => {
  const { storage, vault } = createVault();
  await vault.load();
  await vault.stash(dataWith(11));
  const loaded = await createSaveVault({ storage, codec }).load();
  assert.equal(loaded.status, LoadStatus.LOADED);
  assert.equal(loaded.save.data.balance, 11);
});

test('a despedida de uma aba atrasada é ignorada', async () => {
  const storage = createMemoryStorage({ current: sealed(10, 1) });
  const late = createSaveVault({ storage, codec });
  const recent = createSaveVault({ storage, codec });
  await late.load();
  await recent.load();
  await recent.save(dataWith(50));
  await late.stash(dataWith(5));
  assert.equal((await recent.load()).save.data.balance, 50);
});

test('a despedida vale mesmo se a gravação em andamento terminar ou se perder', async () => {
  for (const isLost of [true, false]) {
    const { storage, vault } = createVault({ current: sealed(10, 1) });
    await vault.load();
    const { write } = storage;
    storage.write = async (decide) => {
      if (isLost) decide({ ...storage.slots });
      else await write(decide);
      return new Promise(() => {});
    };
    vault.save(dataWith(20));
    await vault.stash(dataWith(21));
    const loaded = await createSaveVault({ storage, codec }).load();
    assert.equal(loaded.save.data.balance, 21);
  }
});

test('despedida danificada não atrapalha o save normal', async () => {
  const current = sealed(10, 1);
  for (const farewell of ['lixo', {}, { parents: [current.checksum], save: corrupted(sealed(9, 2)) }]) {
    const { vault } = createVault({ current, farewell });
    const loaded = await vault.load();
    assert.equal(loaded.status, LoadStatus.LOADED);
    assert.equal(loaded.save.data.balance, 10);
  }
});

test('falha na despedida é relatada sem interromper', async () => {
  const { storage, vault } = createVault();
  await vault.load();
  storage.failure = new Error('disco');
  await assert.doesNotReject(vault.stash(dataWith(1)));
});

test('depois de uma recuperação, a despedida também é retomada', async () => {
  const { storage, vault } = createVault({ current: corrupted(sealed(30, 3)), previous: sealed(20, 2) });
  await vault.load();
  await vault.stash(dataWith(25));
  const loaded = await createSaveVault({ storage, codec }).load();
  assert.equal(loaded.status, LoadStatus.RECOVERED);
  assert.equal(loaded.save.data.balance, 25);
});
