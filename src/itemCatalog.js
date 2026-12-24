import { ItemId } from './domain/items.js';

const entry = (name, icon) => Object.freeze({ name, icon });

export const ITEM_CATALOG = Object.freeze({
  [ItemId.HOE]: entry('Enxada', 0),
  [ItemId.WATERING_CAN]: entry('Regador', 1),
  [ItemId.TURNIP_SEEDS]: entry('Sementes de nabo', 2),
  [ItemId.PUMPKIN_SEEDS]: entry('Sementes de abóbora', 3),
  [ItemId.TURNIP]: entry('Nabo', 4),
  [ItemId.PUMPKIN]: entry('Abóbora', 5),
  [ItemId.RADISH_SEEDS]: entry('Sementes de rabanete', 6),
  [ItemId.RADISH]: entry('Rabanete', 7),
});
