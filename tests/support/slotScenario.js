import { createGameState } from '../../src/domain/gameState.js';
import { createGameStore } from '../../src/gameStore.js';
import { createAutosave } from '../../src/saves/autosave.js';
import { createBackup } from '../../src/saves/backup.js';
import { createBackupFlows } from '../../src/saves/backupFlows.js';
import { createGameFlows } from '../../src/saves/gameFlows.js';
import { createGameSession } from '../../src/saves/gameSession.js';
import { createSaveCodec } from '../../src/saves/saveCodec.js';
import { captureSaveData } from '../../src/saves/saveData.js';
import { createSlotPicker } from '../../src/saves/slotPicker.js';
import { createSlotShelf } from '../../src/saves/slotShelf.js';
import { createAdvancedState, createMemoryDatabase } from './saveFixtures.js';

export const dataWith = (balance) => ({ ...captureSaveData(createAdvancedState()), balance });

export const createSlotScenario = async (t, balances = {}) => {
  const database = createMemoryDatabase();
  const codec = createSaveCodec();
  const store = createGameStore(createGameState());
  const autosave = createAutosave({ store });
  const shelf = createSlotShelf({ database, codec, reportError: () => {} });
  const session = createGameSession({ store, shelf, autosave, drawSeed: () => 1 });
  const script = [];
  const asked = [];
  const downloads = [];
  const files = {
    picked: null,
    pick: async () => files.picked,
    download: (name, text) => downloads.push({ name, save: JSON.parse(text) }),
  };
  const answer = async (content) => {
    asked.push(content);
    const next = script.shift() ?? null;
    return typeof next === 'function' ? next(content) : next;
  };
  const dialog = { ask: answer, askSlot: answer, askLook: answer };
  const backup = createBackup({ codec, files });
  const picker = createSlotPicker({ shelf, session, dialog });
  const backups = createBackupFlows({ store, picker, session, dialog, backup });
  const games = createGameFlows({ picker, session, dialog, backup, backups });

  for (const [slotId, balance] of Object.entries(balances)) {
    await shelf.vaultOf(slotId).fill(dataWith(balance));
  }
  t.after(() => autosave.stop());
  return {
    database,
    store,
    autosave,
    shelf,
    session,
    script,
    asked,
    downloads,
    files,
    dialog,
    backup,
    backups,
    games,
    recordsOf: (slotId) => structuredClone(database.slot(slotId).slots),
    balanceOf: (slotId) => database.slot(slotId).slots.current?.data?.balance ?? null,
    earn: (balance) => store.update({ economy: { ...store.state.economy, balance } }),
  };
};

export const pick = (slotId) => ({ choice: 'pick', slotId });
export const erase = (slotId) => ({ choice: 'erase', slotId });
export const footer = (choice) => ({ choice, slotId: null });
