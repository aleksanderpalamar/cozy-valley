import { RegionId } from '../regionIds.js';
import { RepairId } from './repairIds.js';
import { isRepaired } from './repairs.js';

const BROKEN_STAIRS = 'A escada cedeu: faltam degraus para subir';

export const describeObstacle = (state, fromId, toId) => {
  const isFirstFlight = fromId === RegionId.LIGHTHOUSE && toId === RegionId.LIGHTHOUSE_WORKS;
  return isFirstFlight && !isRepaired(state, RepairId.STAIRS) ? BROKEN_STAIRS : null;
};
