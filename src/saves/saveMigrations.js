export const SAVE_VERSION = 9;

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

const DEFAULT_CLOCK = Object.freeze({ day: 1, minutes: 540 });
const MOISTURE_CHANGE = Object.freeze({ from: 12_000, to: 360_000 });
const GROWTH_CHANGES = Object.freeze({
  turnip: Object.freeze({ from: 8_000, to: 120_000 }),
  pumpkin: Object.freeze({ from: 14_000, to: 240_000 }),
  radish: Object.freeze({ from: 5_000, to: 60_000 }),
});

const rescale = (value, { from, to }) => (value * to) / from;

const rescaleCrop = (crop) =>
  crop && { ...crop, growthMs: rescale(crop.growthMs, GROWTH_CHANGES[crop.cropId]) };

const addClock = (data) => ({
  ...data,
  clock: { ...DEFAULT_CLOCK },
  routines: {},
  plots: data.plots.map((plot) => ({
    ...plot,
    moistureMs: rescale(plot.moistureMs, MOISTURE_CHANGE),
    crop: rescaleCrop(plot.crop),
  })),
});

const addStamina = (data) => ({
  ...data,
  bagLevel: 0,
  homeChest: emptySlots(20),
  stamina: 100,
});

const addStory = (data) => ({
  ...data,
  story: { heard: {}, choices: {}, moments: [] },
});

const addBonds = (data) => ({
  ...data,
  bonds: { answers: {}, days: {}, mended: [] },
});

const addNeeds = (data) => ({ ...data, needs: { satiety: 100, hydration: 100 } });

const listNpcsOnce = (data) => ({ ...data, metNpcs: [...new Set(data.metNpcs)] });

export const SAVE_MIGRATIONS = Object.freeze({
  1: addExploration,
  2: addHomestead,
  3: addClock,
  4: addStamina,
  5: addStory,
  6: addBonds,
  7: addNeeds,
  8: listNpcsOnce,
});
