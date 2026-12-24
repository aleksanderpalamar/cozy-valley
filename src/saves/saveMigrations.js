export const SAVE_VERSION = 2;

const ADDED_SLOTS = Object.freeze([null, null, null]);

const addExploration = (data) => ({
  ...data,
  inventory: [...data.inventory, ...ADDED_SLOTS],
  exploration: { visited: [], inspected: [], facts: [], gathered: {} },
});

export const SAVE_MIGRATIONS = Object.freeze({ 1: addExploration });
