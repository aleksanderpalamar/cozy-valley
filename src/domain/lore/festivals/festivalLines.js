import { NpcId } from '../../npcs.js';
import { FLOWER_LINES } from './flowerLines.js';
import { HARVEST_LINES } from './harvestLines.js';
import { LIGHT_LINES } from './lightLines.js';
import { SUN_LINES } from './sunLines.js';

export const FESTIVAL_LINES = Object.freeze(
  Object.fromEntries(
    Object.values(NpcId).map((npcId) => [
      npcId,
      Object.freeze([FLOWER_LINES, SUN_LINES, HARVEST_LINES, LIGHT_LINES].flatMap((lines) => lines[npcId])),
    ]),
  ),
);
