import { isAtHome } from '../npcDay.js';
import { tileAt } from '../npcRoutine.js';
import { Prop } from '../props.js';
import { regionMapOf } from '../regionMaps.js';

const BEDSIDE_TILES = 3;

const distanceTo = ({ column, row }) => (bed) => Math.hypot(bed.column - column, bed.row - row);

export const findBedOf = (npc) => {
  const distance = distanceTo(tileAt(npc));
  const [bed = null] = regionMapOf(npc.regionId)
    .props.filter((prop) => prop.type === Prop.BED && distance(prop) <= BEDSIDE_TILES)
    .toSorted((first, second) => distance(first) - distance(second));
  return bed;
};

export const listSleepers = (npcs, regionId) =>
  npcs
    .filter((npc) => npc.regionId === regionId && isAtHome(npc))
    .map((npc) => ({ npcId: npc.npcId, bed: findBedOf(npc) }))
    .filter(({ bed }) => bed !== null);
