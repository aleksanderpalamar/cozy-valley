import { Prop } from '../domain/props.js';

const DEFAULT_LOOK = Object.freeze({ variants: 1, columns: 1, flat: false, jitter: 0, lift: 0 });

const look = (overrides) => Object.freeze({ ...DEFAULT_LOOK, ...overrides });

const LOOKS = Object.freeze({
  [Prop.TREE]: look({ variants: 4, jitter: 2 }),
  [Prop.FOREST]: look({ variants: 4, jitter: 5 }),
  [Prop.ROCK]: look({ variants: 2 }),
  [Prop.BUSH]: look({ variants: 2, jitter: 1 }),
  [Prop.HOUSE]: look({ columns: 6 }),
  [Prop.SHOP]: look({ columns: 6 }),
  [Prop.ROSE_COTTAGE]: look({ columns: 6 }),
  [Prop.TEAL_COTTAGE]: look({ columns: 6 }),
  [Prop.SLATE_COTTAGE]: look({ columns: 6 }),
  [Prop.LILAC_COTTAGE]: look({ columns: 6 }),
  [Prop.WELL]: look({ columns: 2 }),
  [Prop.BRIDGE]: look({ columns: 6, flat: true }),
  [Prop.MUSHROOM]: look({ variants: 2, jitter: 2 }),
  [Prop.STALL]: look({ columns: 3 }),
  [Prop.FOUNTAIN]: look({ columns: 3 }),
  [Prop.BED]: look({ columns: 2 }),
  [Prop.TABLE]: look({ columns: 2 }),
  [Prop.BOOKSHELF]: look({ columns: 2 }),
  [Prop.STOVE]: look({ columns: 2 }),
  [Prop.DRESSER]: look({ columns: 2 }),
  [Prop.FIREPLACE]: look({ columns: 3 }),
  [Prop.COUNTER]: look({ columns: 3 }),
  [Prop.PANTRY_SHELF]: look({ columns: 2 }),
  [Prop.MAIL_SHELF]: look({ columns: 2 }),
  [Prop.LETTER_DESK]: look({ columns: 2 }),
  [Prop.FLOWER_TABLE]: look({ columns: 2 }),
  [Prop.WINDOW]: look({ columns: 1, flat: true, lift: 6 }),
  [Prop.PORTRAIT]: look({ columns: 1, flat: true, lift: 6 }),
  [Prop.WALL_MAP]: look({ columns: 2, flat: true, lift: 6 }),
  [Prop.MENU_BOARD]: look({ columns: 1, flat: true, lift: 6 }),
  [Prop.HANGING_HERBS]: look({ columns: 1, flat: true, lift: 6 }),
  [Prop.RUG]: look({ columns: 4, flat: true }),
  [Prop.DOOR_MAT]: look({ columns: 2, flat: true }),
  [Prop.FLOWERS]: look({ variants: 4, flat: true }),
  [Prop.TALL_GRASS]: look({ variants: 3, jitter: 2 }),
  [Prop.LILY]: look({ variants: 2, flat: true }),
});

export const resolveLook = (type) => LOOKS[type] ?? DEFAULT_LOOK;
