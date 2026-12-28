import { NPCS } from '../domain/npcs.js';
import { describeArea } from '../domain/placeArea.js';
import { TILE_SIZE } from '../domain/terrain.js';

const BED_AREA = Object.freeze({ width: 2, height: 3 });

export const describeSleep = (npcId) =>
  `Shhh… ${NPCS[npcId].name} está dormindo. A conversa espera.`;

export const listBedsides = (sleepers) =>
  sleepers.map(({ npcId, bed: { column, row } }) => ({
    npcId,
    label: `Espiar: ${NPCS[npcId].name}, dormindo`,
    x: (column + 1) * TILE_SIZE,
    y: row * TILE_SIZE,
    area: describeArea({ column, row }, BED_AREA),
  }));
