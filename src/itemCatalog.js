import { ItemId } from './domain/items.js';
import { SpeciesId } from './domain/livestock.js';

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
  [ItemId.AXE]: entry('Machado', 14),
  [ItemId.PICKAXE]: entry('Picareta', 15),
  [ItemId.FISHING_ROD]: entry('Vara de pesca', 16),
  [ItemId.STICK]: entry('Graveto', 17),
  [ItemId.STONE]: entry('Pedra', 18),
  [ItemId.FIBER]: entry('Fibra', 19),
  [ItemId.WOOD]: entry('Madeira', 20),
  [ItemId.COPPER_ORE]: entry('Minério de cobre', 21),
  [ItemId.PLANK]: entry('Tábua', 22),
  [ItemId.BRICK]: entry('Tijolo de pedra', 23),
  [ItemId.ROPE]: entry('Corda', 24),
  [ItemId.NAILS]: entry('Pregos', 25),
  [ItemId.FEED]: entry('Ração', 26),
  [ItemId.EGG]: entry('Ovo', 27),
  [ItemId.DEW_MINNOW]: entry('Lambari-orvalho', 28),
  [ItemId.WHISKER_FISH]: entry('Bigodudo', 29),
  [ItemId.LANTERN_CARP]: entry('Carpa-lanterna', 30),
  [ItemId.STRIPED_DASHER]: entry('Listradinho', 31),
  [ItemId.MOSS_TROUT]: entry('Truta-musgo', 32),
  [ItemId.TIDE_SARDINE]: entry('Sardinha-maré', 33),
  [ItemId.SHELL_FISH]: entry('Peixe-concha', 34),
  [ItemId.MOON_RAY]: entry('Arraia-lua', 35),
  [ItemId.ECHO_FISH]: entry('Peixe-eco', 36),
  [ItemId.CANTEEN]: entry('Cantil', 43),
  [ItemId.BREAD]: entry('Pão caseiro', 44),
});

export const SPECIES_ICONS = Object.freeze({ [SpeciesId.HEN]: 41 });
