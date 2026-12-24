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
  [ItemId.SHELL]: entry('Concha', 9),
  [ItemId.GLOW_CAP]: entry('Cogumelo-lume', 10),
  [ItemId.DEW_CRYSTAL]: entry('Cristal de orvalho', 11),
  [ItemId.SEA_LAVENDER]: entry('Lavanda-do-mar', 12),
  [ItemId.BELL_TONGUE]: entry('Badalo de bronze', 13),
});
