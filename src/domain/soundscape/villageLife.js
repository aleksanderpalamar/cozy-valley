import { Activity } from '../movement.js';
import { isAtHome } from '../npcDay.js';
import { TILE_SIZE } from '../terrain.js';
import { feetOf, stepCueAt } from './footing.js';
import { createStride } from './footsteps.js';
import { hearAt } from './hearing.js';
import { isDoorBetween } from './passages.js';
import { SoundCue } from './soundCues.js';

const STEP = Object.freeze({ range: 7, level: 0.5, strideTiles: 0.9 });
const DOOR = Object.freeze({ range: 11, level: 0.6 });

const placeOf = ({ regionId, x, y, facing }) => ({
  regionId,
  column: x / TILE_SIZE - 0.5,
  row: y / TILE_SIZE - 0.5,
  facing,
});

const isPassing = ({ regionId }, before, hereId) =>
  before !== undefined &&
  isDoorBetween(before.regionId, regionId) &&
  (regionId === hereId || before.regionId === hereId);

export const createVillageLife = () => {
  const strides = new Map();

  const strideOf = (npcId) => {
    if (!strides.has(npcId)) strides.set(npcId, createStride(STEP.strideTiles));
    return strides.get(npcId);
  };

  const hearSteps = (npc, state, listener) => {
    const place = placeOf(npc);
    const isWalking = npc.activity === Activity.WALKING && !isAtHome(npc);
    if (!strideOf(npc.npcId).follow(isWalking ? place : null)) return [];
    if (npc.regionId !== state.location.regionId) return [];
    const { level, pan } = hearAt(listener, place, STEP.range);
    if (level === 0) return [];
    return [{ cue: stepCueAt(state, npc.regionId, place), level: level * STEP.level, pan }];
  };

  const hearDoors = (npc, before, { location }, listener) => {
    if (!isPassing(npc, before, location.regionId)) return [];
    const doorway = placeOf(npc.regionId === location.regionId ? npc : before);
    const { level, pan } = hearAt(listener, doorway, DOOR.range);
    return level === 0 ? [] : [{ cue: SoundCue.DOOR, level: level * DOOR.level, pan }];
  };

  return {
    follow(state, previous) {
      if (state.routines === previous.routines || state.location === null) return [];
      const listener = feetOf(state.location);
      return Object.entries(state.routines).flatMap(([npcId, npc]) => [
        ...hearSteps({ npcId, ...npc }, state, listener),
        ...hearDoors(npc, previous.routines[npcId], state, listener),
      ]);
    },
  };
};
