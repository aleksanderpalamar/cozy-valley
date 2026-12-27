import { ExitId } from '../exits.js';
import { isCleared } from '../land.js';
import { RegionId } from '../regionIds.js';
import { REGIONS } from '../regions.js';
import { toSpotId } from '../gathering.js';
import { CAVE_LEVELS, levelOf } from './caveLevels.js';

export const WayKind = Object.freeze({ UP: 'up', DOWN: 'down', ACROSS: 'across' });

export const SHORTCUT_RUBBLE = Object.freeze({ regionId: RegionId.CAVE_DEPTHS, column: 52, row: 34 });

const SHORTCUT_ENDS = Object.freeze([RegionId.CAVE_GALLERIES, RegionId.CAVE_DEPTHS]);

const WAY_KINDS = Object.freeze({
  [ExitId.SOUTH]: WayKind.UP,
  [ExitId.NORTH]: WayKind.DOWN,
  [ExitId.EAST]: WayKind.ACROSS,
});

const isVisited = ({ exploration }, regionId) => exploration.visited.includes(regionId);

const isShortcutKnown = (state) =>
  isCleared(state, toSpotId(SHORTCUT_RUBBLE.regionId, SHORTCUT_RUBBLE)) ||
  !isVisited(state, RegionId.CAVE_CRYSTALS);

const isShortcut = (kind, regionId) => kind === WayKind.ACROSS && SHORTCUT_ENDS.includes(regionId);

const isKnown = (state, { kind, regionId }) =>
  isVisited(state, regionId) && (!isShortcut(kind, regionId) || isShortcutKnown(state));

const listWays = (regionId) =>
  Object.entries(REGIONS[regionId].connections).map(([exitId, connection]) => ({
    kind: WAY_KINDS[exitId],
    regionId: connection.regionId,
  }));

export const describeCaveLevel = (state, regionId) => {
  const level = levelOf(regionId);
  if (level === null) return null;
  return {
    number: level.number,
    total: CAVE_LEVELS.length,
    name: REGIONS[regionId].name,
    ways: listWays(regionId)
      .filter((way) => isKnown(state, way))
      .map((way) => ({ ...way, name: REGIONS[way.regionId].name })),
  };
};
