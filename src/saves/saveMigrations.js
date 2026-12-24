export const SAVE_VERSION = 3;

const emptySlots = (count) => Array(count).fill(null);

const addExploration = (data) => ({
  ...data,
  inventory: [...data.inventory, ...emptySlots(3)],
  exploration: { visited: [], inspected: [], facts: [], gathered: {} },
});

const addHomestead = (data) => ({
  ...data,
  inventory: [...data.inventory, ...emptySlots(12)],
  land: { cleared: {} },
  homestead: { buildings: [], animals: [], lastId: 0 },
});

export const SAVE_MIGRATIONS = Object.freeze({ 1: addExploration, 2: addHomestead });
