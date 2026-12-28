import { addCooking, addDining, addFestivals, addLighthouse, markPrologueDone, openNewPlaces } from './placeMigrations.js';
import { redressProtagonist } from './lookMigration.js';
import { addLibrary } from './libraryMigration.js';
import { addDurability } from './toolMigration.js';

export const SAVE_VERSION = 28;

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

const CALM_DAY = Object.freeze(['sunny', 'sunny', 'partly-cloudy']);
const SEED_FACTOR = 7_919;

const createCalmDay = (day) => ({
  day,
  blocks: CALM_DAY.map((weather) => ({ weather, intensity: 0.5 })),
});

const deriveSeed = ({ clock, balance, stamina }) =>
  (clock.day * SEED_FACTOR + Math.floor(clock.minutes * 1_000) + balance + Math.floor(stamina)) %
  2 ** 32;

const addSeasons = (data) => ({
  ...data,
  calendar: { firstDay: data.clock.day },
  climate: {
    seed: deriveSeed(data),
    today: createCalmDay(data.clock.day),
    tomorrow: createCalmDay(data.clock.day + 1),
  },
});

const addProtagonist = (data) => ({
  ...data,
  protagonist: {
    name: 'Raposinha',
    look: { fur: 'orange', outfit: 'lake', scarf: 'sun', headwear: 'leaf' },
  },
});

const human = (skin, hairColor) => Object.freeze({ skin, hairColor });

const HUMAN_TRAITS = Object.freeze({
  orange: human('fair', 'copper'),
  red: human('rosy', 'red'),
  honey: human('golden', 'honey'),
  cocoa: human('brown', 'coffee'),
  rose: human('rosy', 'rose'),
  snow: human('fair', 'silver'),
  silver: human('olive', 'silver'),
  night: human('tan', 'black'),
});

const humanizeLook = ({ fur, ...clothes }) => ({
  ...HUMAN_TRAITS[fur],
  hairStyle: 'braids',
  ...clothes,
});

const humanizeProtagonist = (data) => ({
  ...data,
  protagonist: {
    ...data.protagonist,
    physique: 'type-a',
    gender: 'undisclosed',
    look: humanizeLook(data.protagonist?.look ?? {}),
  },
});

const addConfidences = (data) => ({
  ...data,
  protagonist: { ...data.protagonist, pronouns: { kind: 'undisclosed' } },
  confidences: {},
});

const HOME_SPOT = 'farm:';

const listWorkedTiles = ({ plots, land }) => [
  ...plots.map(({ column, row }) => `${column},${row}`),
  ...Object.keys(land.cleared)
    .filter((spotId) => spotId.startsWith(HOME_SPOT))
    .map((spotId) => spotId.slice(HOME_SPOT.length)),
];

const addWilds = (data) => {
  const { day, minutes } = data.clock;
  const tended = listWorkedTiles(data).map((key) => [key, { day, minutes, growthMs: 0 }]);
  return { ...data, wilds: { growthMs: 0, tended: Object.fromEntries(tended) } };
};

const FULL_CAN = 20;

const fillCans = (slots) =>
  slots.map((slot) => (slot?.itemId === 'watering-can' ? { ...slot, water: FULL_CAN } : slot));

const fillWateringCans = (data) => ({
  ...data,
  inventory: fillCans(data.inventory),
  homeChest: fillCans(data.homeChest),
  homestead: {
    ...data.homestead,
    buildings: data.homestead.buildings.map((building) => ({ ...building, storage: fillCans(building.storage) })),
  },
});

const addFolklore = (data) => ({ ...data, folklore: { accounts: [], clues: [], encounters: {} } });

const addInquiry = (data) => ({
  ...data,
  inquiry: { evidence: {}, started: {}, attempts: {}, hints: {}, solved: {}, endings: {}, reconciled: [] },
  journal: { lastNoteId: 0, notes: [] },
});

export const SAVE_MIGRATIONS = Object.freeze({
  1: addExploration,
  2: addHomestead,
  3: addClock,
  4: addStamina,
  5: addStory,
  6: addBonds,
  7: addNeeds,
  8: listNpcsOnce,
  9: addSeasons,
  10: addProtagonist,
  11: humanizeProtagonist,
  12: addConfidences,
  13: markPrologueDone,
  14: addWilds,
  15: addDurability,
  16: fillWateringCans,
  17: addLibrary,
  18: addDining,
  19: addFolklore,
  20: addInquiry,
  21: openNewPlaces,
  22: openNewPlaces,
  23: addFestivals,
  24: addLighthouse,
  25: addCooking,
  26: openNewPlaces,
  27: redressProtagonist,
});
