import { Direction } from './direction.js';
import { NpcId } from './npcs.js';
import { RegionId } from './regionIds.js';

const { UP, DOWN, LEFT, RIGHT } = Direction;

const stay = (regionId, column, row, seconds, facing) =>
  Object.freeze({ regionId, column, row, pauseMs: seconds * 1000, facing });

const library = (...details) => stay(RegionId.LIBRARY, ...details);
const cantina = (...details) => stay(RegionId.CANTINA, ...details);
const atelier = (...details) => stay(RegionId.FLOWER_SHOP, ...details);
const village = (...details) => stay(RegionId.VILLAGE, ...details);
const ruins = (...details) => stay(RegionId.RUINS, ...details);
const cave = (...details) => stay(RegionId.CAVE, ...details);
const beach = (...details) => stay(RegionId.BEACH, ...details);

export const NPC_SCHEDULES = Object.freeze({
  [NpcId.CELINA]: Object.freeze([
    library(21, 13, 24, DOWN),
    library(13, 12, 7, UP),
    library(18, 12, 9, UP),
    library(21, 13, 30, DOWN),
    library(24, 12, 6, UP),
    library(21, 13, 26, LEFT),
    village(29, 27, 14, UP),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    atelier(13, 12, 9, UP),
    atelier(12, 15, 7, RIGHT),
    atelier(21, 12, 8, UP),
    cantina(18, 12, 22, LEFT),
    village(25, 28, 8, UP),
    beach(8, 31, 12, LEFT),
    beach(39, 21, 14, RIGHT),
  ]),
  [NpcId.NILO]: Object.freeze([
    ruins(31, 23, 18, UP),
    ruins(47, 14, 9, UP),
    ruins(13, 20, 10, UP),
    ruins(13, 32, 14, UP),
    ruins(25, 23, 16, RIGHT),
    library(19, 13, 26, RIGHT),
  ]),
  [NpcId.CORA]: Object.freeze([
    beach(48, 17, 14, DOWN),
    beach(42, 22, 16, UP),
    beach(44, 19, 8, RIGHT),
    beach(33, 36, 12, UP),
    beach(56, 30, 12, RIGHT),
  ]),
  [NpcId.PINGO]: Object.freeze([
    beach(40, 23, 16, RIGHT),
    beach(29, 23, 6, DOWN),
    beach(33, 31, 7, DOWN),
    beach(44, 23, 14, LEFT),
    village(45, 17, 26, RIGHT),
    village(34, 27, 9, LEFT),
  ]),
  [NpcId.BREU]: Object.freeze([
    cave(44, 34, 14, DOWN),
    cave(32, 27, 9, LEFT),
    cave(8, 19, 9, UP),
    cave(27, 10, 12, UP),
    ruins(29, 23, 24, RIGHT),
  ]),
});
