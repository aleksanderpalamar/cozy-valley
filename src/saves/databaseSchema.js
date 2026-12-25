import { SlotId } from './slots.js';

export const DATABASE_NAME = 'cozy-valley';
export const SAVES_STORE = 'saves';

export const RecordName = Object.freeze({
  CURRENT: 'current',
  PREVIOUS: 'previous',
  FAREWELL: 'farewell',
  DAMAGED: 'damaged',
});

export const recordKey = (slotId, name) => `${slotId}/${name}`;

const createSavesStore = (database) => database.createObjectStore(SAVES_STORE);

const moveRecord = (saves, from, to) => {
  const request = saves.get(from);
  request.onsuccess = () => {
    if (request.result === undefined) return;
    saves.put(request.result, to);
    saves.delete(from);
  };
};

const moveSingleSaveToFirstSlot = (_database, transaction) => {
  const saves = transaction.objectStore(SAVES_STORE);
  Object.values(RecordName).forEach((name) =>
    moveRecord(saves, name, recordKey(SlotId.FIRST, name)),
  );
};

export const DATABASE_UPGRADES = Object.freeze([createSavesStore, moveSingleSaveToFirstSlot]);
