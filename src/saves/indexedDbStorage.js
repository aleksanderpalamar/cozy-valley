import { DATABASE_NAME, DATABASE_UPGRADES, SAVES_STORE } from './databaseSchema.js';

const SlotKey = Object.freeze({ CURRENT: 'current', PREVIOUS: 'previous', FAREWELL: 'farewell' });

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

const readSlots = async (saves) => {
  const [current, previous, farewell] = await Promise.all([
    resultOf(saves.get(SlotKey.CURRENT)),
    resultOf(saves.get(SlotKey.PREVIOUS)),
    resultOf(saves.get(SlotKey.FAREWELL)),
  ]);
  return { current, previous, farewell };
};

const applyDecision = async (transaction, decide) => {
  const saves = transaction.objectStore(SAVES_STORE);
  const next = decide(await readSlots(saves));
  if (next === null) return false;
  try {
    saves.put(next.current, SlotKey.CURRENT);
    saves.put(next.previous, SlotKey.PREVIOUS);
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
    async read() {
      return readSlots((await begin('readonly')).objectStore(SAVES_STORE));
    },
    async stash(farewell) {
      const transaction = await begin('readwrite');
      const completion = completionOf(transaction);
      transaction.objectStore(SAVES_STORE).put(farewell, SlotKey.FAREWELL);
      transaction.commit?.();
      await completion;
    },
    async write(decide) {
      const transaction = await begin('readwrite');
      const [isWritten] = await Promise.all([
        applyDecision(transaction, decide),
        completionOf(transaction),
      ]);
      return isWritten;
    },
  };
};
