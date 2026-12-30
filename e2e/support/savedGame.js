import { createSaveCodec } from '../../src/saves/saveCodec.js';
import { captureSaveData } from '../../src/saves/saveData.js';
import { SAVE_VERSION } from '../../src/saves/saveMigrations.js';
import { createAdvancedState } from '../../tests/support/saveFixtures.js';

export const LAST_VERSION = SAVE_VERSION;

export const createSave = () =>
  createSaveCodec().seal({ data: captureSaveData(createAdvancedState()), revision: 1, savedAt: 1 });

export const createOlderSave = () => {
  const { drops, ...data } = captureSaveData(createAdvancedState());
  return createSaveCodec({ version: SAVE_VERSION - 1 }).seal({ data, revision: 1, savedAt: 1 });
};

const useSaves = (mode, record) =>
  new Promise((resolve, reject) => {
    const opening = indexedDB.open('cozy-valley', 2);
    opening.onupgradeneeded = () => opening.result.createObjectStore('saves');
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const transaction = opening.result.transaction('saves', mode);
      const saves = transaction.objectStore('saves');
      const request = record === undefined ? saves.get('slot-1/current') : saves.put(record, 'slot-1/current');
      transaction.oncomplete = () => {
        opening.result.close();
        resolve(request.result);
      };
    };
  });

export const readSave = (page) => page.evaluate(useSaves, 'readonly');

export const writeSave = (page, record) => page.evaluate(useSaves, 'readwrite', record);
