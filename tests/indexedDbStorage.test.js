import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IDBFactory } from 'fake-indexeddb';
import { DATABASE_NAME, DATABASE_UPGRADES, SAVES_STORE } from '../src/saves/databaseSchema.js';
import { createIndexedDbStorage } from '../src/saves/indexedDbStorage.js';
import { SLOT_IDS, SlotId } from '../src/saves/slots.js';
import { LoadStatus } from '../src/saves/loadResult.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { captureSaveData, restoreGameState } from '../src/saves/saveData.js';
import { SaveOutcome, createSaveVault } from '../src/saves/saveVault.js';
import { createAdvancedState } from './support/saveFixtures.js';

const openSlot = (options, slotId = SlotId.FIRST) =>
  createIndexedDbStorage(options).slot(slotId);
const recordsWith = (records) => ({ current: null, previous: null, farewell: null, damaged: null, ...records });
const EMPTY = recordsWith({});
const createVault = (factory) =>
  createSaveVault({
    storage: openSlot({ factory }),
    codec: createSaveCodec(),
    reportError: () => {},
  });

test('um banco novo começa sem registros', async () => {
  assert.deepEqual(await openSlot({ factory: new IDBFactory() }).read(), EMPTY);
});

test('os registros continuam lá para uma nova conexão', async () => {
  const factory = new IDBFactory();
  const written = await openSlot({ factory }).write(() => ({
    current: { a: 1 },
    previous: null,
  }));
  assert.equal(written, true);
  assert.deepEqual(await openSlot({ factory }).read(), recordsWith({ current: { a: 1 } }));
});

test('desistir da gravação deixa tudo como estava', async () => {
  const storage = openSlot({ factory: new IDBFactory() });
  await storage.write(() => ({ current: 1, previous: 2 }));
  assert.equal(await storage.write(() => null), false);
  assert.deepEqual(await storage.read(), recordsWith({ current: 1, previous: 2 }));
});

test('uma gravação que falha no meio não altera nenhum registro', async () => {
  const storage = openSlot({ factory: new IDBFactory() });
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
  const storages = [openSlot({ factory }), openSlot({ factory })];
  const increment = ({ current }) => ({ current: (current ?? 0) + 1, previous: current });
  await Promise.all(Array.from({ length: 20 }, (_, index) => storages[index % 2].write(increment)));
  assert.deepEqual(await storages[0].read(), recordsWith({ current: 20, previous: 19 }));
});

test('atualizar o esquema do banco preserva os saves', async () => {
  const factory = new IDBFactory();
  const older = openSlot({ factory });
  await older.write(() => ({ current: { a: 1 }, previous: null }));
  const upgrades = [...DATABASE_UPGRADES, (database) => database.createObjectStore('extras')];
  const newer = openSlot({ factory, upgrades });

  assert.deepEqual((await newer.read()).current, { a: 1 });
  await assert.rejects(older.read(), { name: 'VersionError' });
});

test('sem IndexedDB no navegador, a leitura é recusada', async () => {
  await assert.rejects(openSlot({ factory: undefined }).read());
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
  const storage = openSlot({ factory });
  await storage.write(() => ({ current: 1, previous: 2 }));
  await storage.stash(3);
  assert.deepEqual(await openSlot({ factory }).read(), {
    current: 1,
    previous: 2,
    farewell: 3,
    damaged: null,
  });
});

test('cada slot guarda os próprios registros', async () => {
  const database = createIndexedDbStorage({ factory: new IDBFactory() });
  await Promise.all(
    SLOT_IDS.map((slotId) =>
      database.slot(slotId).write(() => ({ current: slotId, previous: null })),
    ),
  );
  await database.slot(SlotId.SECOND).stash('despedida');
  for (const slotId of SLOT_IDS) {
    const farewell = slotId === SlotId.SECOND ? 'despedida' : null;
    assert.deepEqual(
      await database.slot(slotId).read(),
      recordsWith({ current: slotId, farewell }),
    );
  }
});

const seedSingleSave = async (factory, records) => {
  const database = await new Promise((resolve, reject) => {
    const request = factory.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => DATABASE_UPGRADES[0](request.result, request.transaction);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const transaction = database.transaction(SAVES_STORE, 'readwrite');
  Object.entries(records).forEach(([key, value]) =>
    transaction.objectStore(SAVES_STORE).put(value, key),
  );
  await new Promise((resolve) => (transaction.oncomplete = resolve));
  database.close();
};

test('o save único da versão anterior vai inteiro para o primeiro slot', async () => {
  const factory = new IDBFactory();
  const codec = createSaveCodec();
  const state = createAdvancedState();
  const seal = (revision) =>
    codec.seal({ data: captureSaveData(state), revision, savedAt: revision });
  const records = { current: seal(8), previous: seal(7), farewell: { parents: [], save: null } };
  await seedSingleSave(factory, records);

  assert.deepEqual(await openSlot({ factory }).read(), recordsWith(records));
  assert.deepEqual(await openSlot({ factory }, SlotId.SECOND).read(), EMPTY);
  assert.deepEqual(await openSlot({ factory }, SlotId.THIRD).read(), EMPTY);
  const loaded = await createVault(factory).load();
  assert.deepEqual(restoreGameState(loaded.save.data), state);
});

test('a migração preserva também um save que o jogo não consegue ler', async () => {
  const factory = new IDBFactory();
  await seedSingleSave(factory, { current: { version: 999 }, previous: 'lixo' });
  assert.deepEqual(
    await openSlot({ factory }).read(),
    recordsWith({ current: { version: 999 }, previous: 'lixo' }),
  );
});
