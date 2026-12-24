import { Direction } from './direction.js';
import { Activity } from './movement.js';

const COMPANY_DISTANCE = 40;

const isIdle = ({ activity }) => activity === Activity.IDLE;

export const findCompanions = (npc, neighbors) =>
  neighbors.filter(
    (other) =>
      other.npcId !== npc.npcId &&
      isIdle(other) &&
      Math.hypot(other.x - npc.x, other.y - npc.y) <= COMPANY_DISTANCE,
  );

const faceTowards = (from, to) => {
  const x = to.x - from.x;
  const y = to.y - from.y;
  if (Math.abs(x) >= Math.abs(y)) return x < 0 ? Direction.LEFT : Direction.RIGHT;
  return y < 0 ? Direction.UP : Direction.DOWN;
};

export const keepCompany = (npc, neighbors) => {
  if (!isIdle(npc)) return npc;
  const [companion] = findCompanions(npc, neighbors);
  return companion ? { ...npc, facing: faceTowards(npc, companion) } : npc;
};
