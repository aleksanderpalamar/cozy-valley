export const DATABASE_NAME = 'cozy-valley';
export const SAVES_STORE = 'saves';

const createSavesStore = (database) => database.createObjectStore(SAVES_STORE);

export const DATABASE_UPGRADES = Object.freeze([createSavesStore]);
