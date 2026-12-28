import { RepairId } from '../domain/lighthouse/repairIds.js';
import { isLit, isRepaired } from '../domain/lighthouse/repairs.js';
import { Prop } from '../domain/props.js';

const GEAR_TICK_MS = 260;
const GEAR_FRAMES = 4;
const FLAME_TICK_MS = 420;
const FLAME_FRAMES = 2;

const cycle = (now, tickMs, frames) => Math.floor(now / tickMs) % frames;

const mended = (repairId) => (state) => Number(isRepaired(state, repairId));

const FRAMES = Object.freeze({
  [Prop.SPIRAL_STAIRS]: mended(RepairId.STAIRS),
  [Prop.LOOSE_STEPS]: mended(RepairId.STAIRS),
  [Prop.OIL_TANK]: mended(RepairId.LAMP),
  [Prop.GEAR_WORKS]: (state, now) => {
    if (!isRepaired(state, RepairId.GEARS)) return 0;
    return 1 + (isLit(state) ? cycle(now, GEAR_TICK_MS, GEAR_FRAMES) : 0);
  },
  [Prop.GREAT_LENS]: (state, now) => {
    if (!isRepaired(state, RepairId.LENS)) return 0;
    return isLit(state) ? 2 + cycle(now, FLAME_TICK_MS, FLAME_FRAMES) : 1;
  },
});

export const isStateful = ({ type }) => type in FRAMES;

export const frameOf = (state, type, now) => `${type}-${FRAMES[type](state, now)}`;
