import { flood } from '../reach.js';
import { Prop } from '../props.js';
import { tileKey } from '../tiles.js';
import { frontTilesOf } from './front.js';
import { FURNITURE, Use, footprintOf } from './furniture.js';
import { isTreasured } from './heirlooms.js';
import { homeMapOf, homeShellOf } from './homeMap.js';
import { residenceOf } from './residences.js';

const FIREPLACE_WIDTH = 3;
const SIDES = Object.freeze([[0, 1], [0, -1], [1, 0], [-1, 0]]);

const beforeHearth = ({ column, row }) =>
  Array.from({ length: FIREPLACE_WIDTH }, (_, step) => ({ column: column + step, row: row + 1 }));

const besidesOf = (piece) =>
  footprintOf(piece).flatMap(({ column, row }) =>
    SIDES.map(([x, y]) => ({ column: column + x, row: row + y })),
  );

const listApproaches = (piece) => {
  const { use } = FURNITURE[piece.kind];
  if (use === Use.SLEEP) return [besidesOf(piece)];
  const isNeeded = use === Use.STORE || isTreasured(piece);
  return isNeeded ? [frontTilesOf(piece)] : [];
};

export const listEntryTiles = (home) => {
  const mat = homeShellOf(home).props.find(({ type }) => type === Prop.DOOR_MAT);
  return [0, -1].flatMap((up) =>
    [0, 1].map((step) => ({ column: mat.column + step, row: mat.row + up })),
  );
};

export const listOpenings = (home) => [...listEntryTiles(home), ...residenceOf(home).thresholds];

export const isEasyToReach = (home, playerTiles = []) => {
  const map = homeMapOf(home);
  const [door] = listEntryTiles(home);
  const reachable = flood(map.solid, door);
  const isReached = (tile) => reachable.has(tileKey(tile));
  const hearth = map.props.find(({ type }) => type === Prop.FIREPLACE);
  const approaches = [...home.furniture.flatMap(listApproaches), beforeHearth(hearth)];
  return (
    [...listOpenings(home), ...playerTiles].every(isReached) &&
    approaches.every((tiles) => tiles.some(isReached))
  );
};
