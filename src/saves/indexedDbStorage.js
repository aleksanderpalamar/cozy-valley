import {
  DATABASE_NAME,
  DATABASE_UPGRADES,
  RecordName,
  SAVES_STORE,
  recordKey,
} from './databaseSchema.js';

const openDatabase = (factory, upgrades) =>
  new Promise((resolve, reject) => {
    if (!factory) {
      reject(new Error('IndexedDB indisponível neste navegador.'));
      return;
    }
    let isAbandoned = false;
    const request = factory.open(DATABASE_NAME, upgrades.length);
    request.onupgradeneeded = ({ oldVersion }) =>
      upgrades.slice(oldVersion).forEach((upgrade) => upgrade(request.result, request.transaction));
    request.onblocked = () => {
      isAbandoned = true;
      reject(new Error('Outra aba impede a atualização do banco de saves.'));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      if (isAbandoned) request.result.close();
      else resolve(request.result);
    };
  });

const resultOf = (request) =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error);
  });

const completionOf = (transaction) =>
  new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Gravação cancelada.'));
  });

const readRecords = async (saves, slotId) => {
  const names = Object.values(RecordName);
  const records = await Promise.all(
    names.map((name) => resultOf(saves.get(recordKey(slotId, name)))),
  );
  return Object.fromEntries(names.map((name, index) => [name, records[index]]));
};

const applyDecision = async (transaction, slotId, decide) => {
  const saves = transaction.objectStore(SAVES_STORE);
  const next = decide(await readRecords(saves, slotId));
  if (next === null) return false;
  try {
    Object.entries(next).forEach(([name, record]) => saves.put(record, recordKey(slotId, name)));
  } catch (error) {
    transaction.abort();
    throw error;
  }
  return true;
};

export const createIndexedDbStorage = ({ factory, upgrades = DATABASE_UPGRADES }) => {
  let connection = null;

  const forget = () => {
    connection = null;
  };

  const connect = async () => {
    const database = await openDatabase(factory, upgrades);
    database.onclose = forget;
    database.onversionchange = () => {
      forget();
      database.close();
    };
    return database;
  };

  const begin = async (mode) => {
    connection ??= connect();
    try {
      return (await connection).transaction(SAVES_STORE, mode);
    } catch (error) {
      forget();
      throw error;
    }
  };

  return {
    slot: (slotId) => ({
      async read() {
        return readRecords((await begin('readonly')).objectStore(SAVES_STORE), slotId);
      },
      async stash(farewell) {
        const transaction = await begin('readwrite');
        const completion = completionOf(transaction);
        transaction
          .objectStore(SAVES_STORE)
          .put(farewell, recordKey(slotId, RecordName.FAREWELL));
        transaction.commit?.();
        await completion;
      },
      async write(decide) {
        const transaction = await begin('readwrite');
        const [isWritten] = await Promise.all([
          applyDecision(transaction, slotId, decide),
          completionOf(transaction),
        ]);
        return isWritten;
      },
    }),
  };
};
