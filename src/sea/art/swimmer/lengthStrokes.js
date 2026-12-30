import { Direction } from '../../../domain/direction.js';
import { move, part } from '../../../people/pixelGrid.js';
import { TANKS } from '../gearParts.js';
import { STROKE_STEPS } from './sideStrokes.js';
import { MIDDLE, SIDES, TURN } from './swimFrame.js';
import { HairFall, drawHead } from './swimHead.js';
import { bare, body, soaked, stack } from './swimLayers.js';
import { armOf, flipDown, lanternAt, legOf } from './swimParts.js';

const KICKS = 2;
const PERSON_MIDDLE = 14;
const TORSO_ROW = 22;
const SHOULDER = 5;
const HIP = 3;
const FIN_WIDTH = 4;

const HEADINGS = Object.freeze({
  [Direction.UP]: Object.freeze({ forward: -1, shoulderRow: 25, hipRow: 31, headY: 2, torsoY: 1 }),
  [Direction.DOWN]: Object.freeze({ forward: 1, shoulderRow: 23, hipRow: 16, headY: 16, torsoY: 46 }),
});

const BREASTSTROKE = Object.freeze([
  [[3, 11], [-1, 21]],
  [[5, 11], [4, 19]],
  [[7, 8], [13, 14]],
  [[8, 3], [14, 5]],
  [[6, -3], [10, -8]],
  [[3, -5], [4, -11]],
  [[5, 1], [5, 6]],
  [[4, 8], [2, 15]],
]);

const CRAWL = Object.freeze([
  Object.freeze({ arm: [[4, 12], [2, 22]], isWet: false }),
  Object.freeze({ arm: [[5, 9], [4, 18]], isWet: true }),
  Object.freeze({ arm: [[7, 4], [8, 9]], isWet: true }),
  Object.freeze({ arm: [[6, -2], [6, -8]], isWet: true }),
  Object.freeze({ arm: [[7, -4], [7, -11]], isWet: false }),
  Object.freeze({ arm: [[11, -2], [14, -8]], isWet: false }),
  Object.freeze({ arm: [[12, 5], [15, 9]], isWet: false }),
  Object.freeze({ arm: [[9, 10], [9, 19]], isWet: false }),
]);

const SPRAY = Object.freeze([
  part(0, 0, ['..*....*..', '*...+....*', '...*..*...', '.*......+.']),
  part(0, 0, ['.*...*....', '...+....*.', '*....*...*', '..*....+..']),
]);
const EDGES = Object.freeze([
  part(0, 0, ['*', '*', '+', '.', '*', '+']),
  part(0, 0, ['+', '.', '*', '*', '+', '.']),
]);

const turned = (arm, side, forward) => arm.map(([out, ahead]) => [out * side, ahead * forward]);

const legsOf = (kit, inks, { hipRow, forward }, step) =>
  SIDES.flatMap((side) => {
    const swing = Math.sin(((step + 0.5) / STROKE_STEPS) * TURN * KICKS) * side;
    const x = MIDDLE + HIP * side - 0.5;
    const row = (length) => hipRow - forward * length;
    return legOf(kit, inks, [[x, hipRow], [x + side, row(5)], [x + side * 0.5, row(8 + swing * 2)]], [0, -forward], FIN_WIDTH);
  });

const torsoOf = (person, kit, { forward, torsoY }) => {
  const pieces = kit.dress(person.back.torso);
  const turnedPieces = forward > 0 ? pieces.map(flipDown) : pieces;
  return turnedPieces.map((piece) => move(piece, MIDDLE - PERSON_MIDDLE, torsoY));
};

const tankOf = ({ hasTank }, { forward, torsoY }) => {
  if (!hasTank) return [];
  const tank = forward > 0 ? flipDown(TANKS[Direction.UP]) : TANKS[Direction.UP];
  return [move(tank, MIDDLE - PERSON_MIDDLE, torsoY + (forward > 0 ? -4 : 4))];
};

const armAt = (inks, { shoulderRow, forward }, side, arm) =>
  armOf(inks, [MIDDLE - 0.5 + SHOULDER * side, shoulderRow], turned(arm, side, forward));

const handOf = ({ shoulderRow, forward }, arm) => {
  const [, [x, y]] = turned(arm, 1, forward);
  return [MIDDLE + SHOULDER + x, shoulderRow + y];
};

const headOf = (person, kit, facing, { headY }) =>
  bare(drawHead(person, facing, kit, { x: MIDDLE - PERSON_MIDDLE, y: headY }, { fall: HairFall.TRAILING }));

export const swimAlong = (person, kit, facing, step) => {
  const heading = HEADINGS[facing];
  const { near } = kit.inks;
  const arm = BREASTSTROKE[step];
  return stack(
    body(legsOf(kit, near, heading, step), SIDES.map((side) => armAt(near, heading, side, arm))),
    body(torsoOf(person, kit, heading)),
    bare(tankOf(kit, heading)),
    bare(lanternAt(kit, handOf(heading, arm))),
    headOf(person, kit, facing, heading),
  );
};

const foamAlong = ({ hipRow, forward }, step) => {
  const feetRow = hipRow - forward * 11 - 2;
  const edges = SIDES.map((side) => move(EDGES[(step + (side > 0 ? 1 : 0)) % EDGES.length], MIDDLE + side * 8 - 1, hipRow - 5));
  return [move(SPRAY[step % SPRAY.length], MIDDLE - 5, feetRow), ...edges];
};

export const crawlAlong = (person, kit, facing, step) => {
  const heading = HEADINGS[facing];
  const { near } = kit.inks;
  const arms = SIDES.map((side, index) => {
    const { arm, isWet } = CRAWL[(step + (index * STROKE_STEPS) / 2) % STROKE_STEPS];
    return { isWet, piece: armAt(near, heading, side, arm) };
  });
  const pick = (isWanted) => arms.filter(({ isWet }) => isWet === isWanted).map(({ piece }) => piece);
  return stack(
    soaked(body(legsOf(kit, near, heading, step), pick(true))),
    body(torsoOf(person, kit, heading)),
    bare(tankOf(kit, heading)),
    bare(foamAlong(heading, step)),
    body(pick(false)),
    headOf(person, kit, facing, heading),
  );
};
