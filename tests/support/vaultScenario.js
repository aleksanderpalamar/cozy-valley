import { captureSaveData } from '../../src/saves/saveData.js';
import { createSaveCodec } from '../../src/saves/saveCodec.js';
import { createSaveVault } from '../../src/saves/saveVault.js';
import { createAdvancedState, createMemoryStorage } from './saveFixtures.js';

export const codec = createSaveCodec();
export const dataWith = (balance) => ({ ...captureSaveData(createAdvancedState()), balance });
export const sealed = (balance, revision) =>
  codec.seal({ data: dataWith(balance), revision, savedAt: revision });
export const corrupted = (save) => ({ ...save, checksum: 'quebrado' });
export const createVault = (records) => {
  const storage = createMemoryStorage(records);
  return { storage, vault: createSaveVault({ storage, codec, reportError: () => {} }) };
};
