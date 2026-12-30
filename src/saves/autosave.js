import { haveDiscoveriesChanged } from '../domain/exploration.js';
import { hasHomesteadChanged } from '../domain/husbandry.js';
import { hasLandChanged } from '../domain/land.js';
import { hasRecovered } from '../domain/needs.js';
import { havePlotsChanged } from '../domain/plots.js';
import { captureSaveData } from './saveData.js';
import { SaveOutcome } from './saveVault.js';

export const AUTOSAVE_MS = 5_000;

export const SaveStatus = Object.freeze({
  OFF: 'off',
  READY: 'ready',
  SAVING: 'saving',
  SAVED: 'saved',
  FAILED: 'failed',
  CONFLICT: 'conflict',
  INVALID: 'invalid',
});

const OUTCOME_STATUSES = Object.freeze({
  [SaveOutcome.SAVED]: SaveStatus.SAVED,
  [SaveOutcome.FAILED]: SaveStatus.FAILED,
  [SaveOutcome.CONFLICT]: SaveStatus.CONFLICT,
  [SaveOutcome.INVALID]: SaveStatus.INVALID,
});

const MILESTONE_FIELDS = Object.freeze([
  'economy',
  'inventory',
  'quests',
  'protagonist',
  'prologue',
  'metNpcs',
  'homeChest',
  'home',
  'story',
  'bonds',
  'library',
  'inquiry',
  'journal',
  'dining',
  'lighthouse',
]);

const isMilestone = (state, previous) =>
  MILESTONE_FIELDS.some((field) => state[field] !== previous[field]) ||
  state.location?.regionId !== previous.location?.regionId ||
  state.clock.day !== previous.clock.day ||
  state.stamina > previous.stamina ||
  hasRecovered(previous.needs, state.needs) ||
  haveDiscoveriesChanged(previous.exploration, state.exploration) ||
  previous.wilds.tended !== state.wilds.tended ||
  hasLandChanged(previous.land, state.land) ||
  hasHomesteadChanged(previous.homestead, state.homestead) ||
  havePlotsChanged(previous.plots, state.plots);

export const createAutosave = ({ store }) => {
  let vault = null;
  let status = SaveStatus.OFF;
  let savedAt = null;
  let savedContent = null;
  let running = null;
  let isPending = false;
  let isActive = false;
  let timer = null;
  let notify = () => {};

  const setStatus = (nextStatus) => {
    status = nextStatus;
    notify(status);
  };

  const writeOnce = async () => {
    const data = captureSaveData(store.state);
    const content = JSON.stringify(data);
    if (content === savedContent) {
      if (status !== SaveStatus.SAVED) setStatus(SaveStatus.SAVED);
      return;
    }

    setStatus(SaveStatus.SAVING);
    const outcome = await vault.save(data);
    if (outcome === SaveOutcome.SAVED) {
      savedContent = content;
      savedAt = Date.now();
    }
    if (outcome === SaveOutcome.CONFLICT) isActive = false;
    setStatus(OUTCOME_STATUSES[outcome]);
  };

  const drain = async () => {
    do {
      isPending = false;
      await writeOnce();
    } while (isPending && isActive);
    running = null;
  };

  const leave = async () => {
    if (!isActive) return;
    const data = captureSaveData(store.state);
    if (JSON.stringify(data) === savedContent) return;
    await Promise.all([vault.stash(data), save()]);
  };

  const save = async () => {
    if (!isActive) return;
    isPending = running !== null;
    running ??= drain();
    await running;
  };

  store.subscribe((state, previous) => {
    if (isActive && isMilestone(state, previous)) save();
  });

  return {
    get status() {
      return status;
    },
    get isActive() {
      return isActive;
    },
    get savedAt() {
      return savedAt;
    },
    onStatus(listener) {
      notify = listener;
    },
    start(nextVault, loadedAt = null) {
      vault = nextVault;
      savedContent = null;
      isActive = true;
      savedAt = loadedAt;
      setStatus(savedAt === null ? SaveStatus.READY : SaveStatus.SAVED);
      clearInterval(timer);
      timer = setInterval(save, AUTOSAVE_MS);
    },
    async stop() {
      isActive = false;
      clearInterval(timer);
      await running;
      setStatus(SaveStatus.OFF);
    },
    save,
    async confirm() {
      await save();
      if (!isActive || status !== SaveStatus.SAVED) return false;
      const isStored = await vault.confirm(JSON.parse(savedContent));
      if (!isStored) savedContent = null;
      return isStored;
    },
    leave,
  };
};
