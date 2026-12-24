import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IDBFactory } from 'fake-indexeddb';
import { DATABASE_UPGRADES } from '../src/saves/databaseSchema.js';
import { createIndexedDbStorage } from '../src/saves/indexedDbStorage.js';
import { LoadStatus } from '../src/saves/loadResult.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SaveOutcome, createSaveVault } from '../src/saves/saveVault.js';
import { createAdvancedState } from './support/saveFixtures.js';

const recordsWith = (records) => ({ current: null, previous: null, farewell: null, ...records });
const EMPTY = recordsWith({});
const createVault = (factory) =>
  createSaveVault({
    storage: createIndexedDbStorage({ factory }),
    codec: createSaveCodec(),
    reportError: () => {},
  });

test('um banco novo começa sem registros', async () => {
  assert.deepEqual(await createIndexedDbStorage({ factory: new IDBFactory() }).read(), EMPTY);
});

test('os registros continuam lá para uma nova conexão', async () => {
  const factory = new IDBFactory();
  const written = await createIndexedDbStorage({ factory }).write(() => ({
    current: { a: 1 },
    previous: null,
  }));
  assert.equal(written, true);
  assert.deepEqual(await createIndexedDbStorage({ factory }).read(), recordsWith({ current: { a: 1 } }));
});

test('desistir da gravação deixa tudo como estava', async () => {
  const storage = createIndexedDbStorage({ factory: new IDBFactory() });
  await storage.write(() => ({ current: 1, previous: 2 }));
  assert.equal(await storage.write(() => null), false);
  assert.deepEqual(await storage.read(), recordsWith({ current: 1, previous: 2 }));
});

test('uma gravação que falha no meio não altera nenhum registro', async () => {
  const storage = createIndexedDbStorage({ factory: new IDBFactory() });
  await storage.write(() => ({ current: 1, previous: 2 }));
  await assert.rejects(storage.write(() => ({ current: 3, previous: () => {} })));
  await assert.rejects(
    storage.write(() => {
      throw new Error('regra');
    }),
  );
  assert.deepEqual(await storage.read(), recordsWith({ current: 1, previous: 2 }));
});

test('gravações simultâneas são aplicadas uma de cada vez', async () => {
  const factory = new IDBFactory();
  const storages = [createIndexedDbStorage({ factory }), createIndexedDbStorage({ factory })];
  const increment = ({ current }) => ({ current: (current ?? 0) + 1, previous: current });
  await Promise.all(Array.from({ length: 20 }, (_, index) => storages[index % 2].write(increment)));
  assert.deepEqual(await storages[0].read(), recordsWith({ current: 20, previous: 19 }));
});

test('atualizar o esquema do banco preserva os saves', async () => {
  const factory = new IDBFactory();
  const older = createIndexedDbStorage({ factory });
  await older.write(() => ({ current: { a: 1 }, previous: null }));
  const upgrades = [...DATABASE_UPGRADES, (database) => database.createObjectStore('extras')];
  const newer = createIndexedDbStorage({ factory, upgrades });

  assert.deepEqual((await newer.read()).current, { a: 1 });
  await assert.rejects(older.read(), { name: 'VersionError' });
});

test('sem IndexedDB no navegador, a leitura é recusada', async () => {
  await assert.rejects(createIndexedDbStorage({ factory: undefined }).read());
  assert.equal((await createVault(undefined).load()).status, LoadStatus.UNREADABLE);
});

test('fechar e reabrir o jogo devolve a mesma partida', async () => {
  const factory = new IDBFactory();
  const state = createAdvancedState();
  const session = createVault(factory);
  await session.load();
  assert.equal(await session.save(captureSaveData(state)), SaveOutcome.SAVED);

  const reopened = await createVault(factory).load();
  assert.equal(reopened.status, LoadStatus.LOADED);
  assert.deepEqual(restoreGameState(reopened.save.data), state);
});

test('a despedida fica em registro próprio e sobrevive ao fechamento', async () => {
  const factory = new IDBFactory();
  const storage = createIndexedDbStorage({ factory });
  await storage.write(() => ({ current: 1, previous: 2 }));
  await storage.stash(3);
  assert.deepEqual(await createIndexedDbStorage({ factory }).read(), {
    current: 1,
    previous: 2,
    farewell: 3,
  });
});
