import { Doing, block, home, placesIn } from './agendaBlocks.js';
import { Direction } from './direction.js';
import { NpcId } from './npcs.js';
import { RegionId } from './regionIds.js';
import { VILLAGE_AGENDAS } from './villageAgendas.js';

const { UP, DOWN, LEFT, RIGHT } = Direction;
const { WORK, MEAL, LEISURE } = Doing;
const library = placesIn(RegionId.LIBRARY);
const village = placesIn(RegionId.VILLAGE);
const ruins = placesIn(RegionId.RUINS);
const cave = placesIn(RegionId.CAVE);
const beach = placesIn(RegionId.BEACH);
const lighthouse = placesIn(RegionId.LIGHTHOUSE);

const REGION_AGENDAS = Object.freeze({
  [NpcId.NILO]: Object.freeze([
    block(
      7,
      WORK,
      ruins(31, 23, 18, UP),
      ruins(47, 14, 9, UP),
      ruins(13, 20, 10, UP),
      ruins(13, 32, 14, UP),
    ),
    block(13, LEISURE, library(19, 13, 26, RIGHT)),
    block(16.5, WORK, ruins(25, 23, 16, RIGHT), ruins(47, 14, 9, UP)),
    block(19, LEISURE, ruins(31, 23, 24, LEFT)),
    home(21.5, placesIn(RegionId.RUINS_TENT), 15, 13),
  ]),
  [NpcId.CORA]: Object.freeze([
    block(6.5, WORK, beach(56, 30, 12, RIGHT), beach(48, 17, 14, DOWN), beach(44, 19, 8, RIGHT)),
    block(12, MEAL, beach(42, 22, 24, UP)),
    block(13.5, WORK, beach(33, 36, 12, UP), beach(56, 30, 12, RIGHT), beach(48, 17, 14, DOWN)),
    block(18.5, LEISURE, beach(42, 22, 26, UP), beach(48, 17, 10, DOWN)),
    home(22.5, lighthouse, 22, 14),
  ]),
  [NpcId.PINGO]: Object.freeze([
    block(8, WORK, beach(29, 23, 6, DOWN), beach(33, 31, 7, DOWN), beach(44, 23, 14, LEFT)),
    block(12, MEAL, beach(40, 23, 24, RIGHT)),
    block(14, LEISURE, village(34, 27, 14, LEFT), village(45, 17, 12, RIGHT)),
    block(16.5, LEISURE, village(45, 17, 26, RIGHT)),
    block(18.5, LEISURE, beach(44, 23, 26, LEFT)),
    home(20.5, lighthouse, 13, 14),
  ]),
  [NpcId.BREU]: Object.freeze([
    home(6, placesIn(RegionId.CAVE_TENT), 20, 13),
    block(12, WORK, cave(44, 34, 14, DOWN), cave(32, 27, 9, LEFT)),
    block(18.5, LEISURE, ruins(29, 23, 24, RIGHT)),
    block(
      21.5,
      WORK,
      cave(8, 19, 9, UP),
      cave(27, 10, 12, UP),
      cave(32, 27, 9, LEFT),
      cave(44, 34, 14, DOWN),
    ),
  ]),
});

export const NPC_AGENDAS = Object.freeze({ ...VILLAGE_AGENDAS, ...REGION_AGENDAS });
