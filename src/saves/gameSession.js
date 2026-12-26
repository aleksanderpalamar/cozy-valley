import { createSeed } from '../domain/climate/randomDraw.js';
import { createGameState } from '../domain/gameState.js';
import { isPrologueDone } from '../domain/prologue/prologueStatus.js';
import { composeLine } from '../domain/protagonist/composeLine.js';
import { narratorVoice } from '../domain/protagonist/voice.js';
import { RegionId } from '../domain/regions.js';
import { SaveStatus } from './autosave.js';
import { LoadStatus } from './loadResult.js';
import { captureSaveData, restoreGameState } from './saveData.js';
import { Notice } from './saveMessages.js';
import { SaveOutcome } from './saveVault.js';

const createTrip = ({ location, protagonist }, notice) => ({
  regionId: location?.regionId ?? RegionId.FARM,
  resumeAt: location,
  notice: composeLine(notice, narratorVoice(protagonist)),
});

const RESUME_NOTICES = Object.freeze({
  [LoadStatus.LOADED]: Notice.WELCOME_BACK,
  [LoadStatus.RECOVERED]: Notice.RECOVERED,
});

const noticeFor = (state, status) => {
  const isStarting = status === LoadStatus.LOADED && !isPrologueDone(state);
  return isStarting ? Notice.CONTROLS : RESUME_NOTICES[status];
};

export const createGameSession = ({ store, shelf, autosave, drawSeed = createSeed }) => {
  let activeSlotId = null;
  let isPlaying = false;

  const isAutosaving = (slotId) => slotId === activeSlotId && autosave.isActive;

  const write = async (slotId, data, { isReplacing }) => {
    const vault = shelf.vaultOf(slotId);
    const outcome = await (isReplacing ? vault.replace(data) : vault.fill(data));
    return outcome === SaveOutcome.SAVED;
  };

  const activate = (slotId, savedAt) => {
    activeSlotId = slotId;
    isPlaying = true;
    autosave.start(shelf.vaultOf(slotId), savedAt);
  };

  const pauseWhile = async (slotId, action) => {
    const wasAutosaving = isAutosaving(slotId);
    const { savedAt } = autosave;
    if (wasAutosaving) await autosave.stop();
    const isDone = await action();
    if (!isDone && wasAutosaving) activate(slotId, savedAt);
    return isDone;
  };

  return {
    get activeSlotId() {
      return activeSlotId;
    },
    get isPlaying() {
      return isPlaying;
    },
    isAutosaving,
    async startNew(slotId, { isReplacing, protagonist }) {
      const state = createGameState({ seed: drawSeed(), protagonist });
      if (!(await write(slotId, captureSaveData(state), { isReplacing }))) return null;
      store.update(state);
      activate(slotId, Date.now());
      return createTrip(state, Notice.CONTROLS);
    },
    async resume(slotId) {
      const result = await shelf.vaultOf(slotId).load();
      if (!(result.status in RESUME_NOTICES)) return { ...result, trip: null };
      store.update(restoreGameState(result.save.data));
      activate(slotId, result.save.savedAt);
      return { ...result, trip: createTrip(store.state, noticeFor(store.state, result.status)) };
    },
    playUnsaved(protagonist) {
      store.update(createGameState({ seed: drawSeed(), protagonist }));
      isPlaying = true;
      return createTrip(store.state, Notice.UNSAVED);
    },
    async saveTo(slotId, options) {
      if (isAutosaving(slotId)) {
        await autosave.save();
        return autosave.status === SaveStatus.SAVED;
      }
      if (!(await write(slotId, captureSaveData(store.state), options))) return false;
      await autosave.stop();
      activate(slotId, Date.now());
      return true;
    },
    importTo: (slotId, data, options) => pauseWhile(slotId, () => write(slotId, data, options)),
    erase: (slotId) =>
      pauseWhile(slotId, async () => {
        const isErased = (await shelf.vaultOf(slotId).erase()) === SaveOutcome.SAVED;
        if (isErased && slotId === activeSlotId) activeSlotId = null;
        return isErased;
      }),
    async settle() {
      await autosave.save();
      return autosave.isActive && autosave.status === SaveStatus.SAVED;
    },
    async close() {
      await autosave.stop();
      activeSlotId = null;
      isPlaying = false;
    },
  };
};
