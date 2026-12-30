import { Direction } from '../../../domain/direction.js';
import { part } from '../../../people/pixelGrid.js';
import { HairFall, drawHead } from './swimHead.js';
import { bare, body, lapAround, soakBelow, soaked, stack } from './swimLayers.js';
import { limb } from './limb.js';
import { armOf, legOf } from './swimParts.js';

export const DUCK_STEPS = 5;

const FOAM_BURST = part(18, 25, [
  '...*....*...*....',
  '.*....*...*....*.',
  '...+*...*...*+...',
  '*.*..*.+..*..*.*.',
  '.+***.*.**.***+..',
  '...+..**.+..+....',
]);
const LAST_FOAM = part(17, 28, [
  '....+..*...+.......',
  '..*+*...+..*+*..+..',
  '*+....*...*....+.*.',
  '..+*..+.*..+.*+....',
]);

const halfway = ([fromX, fromY], [toX, toY]) => [(fromX + toX) / 2, (fromY + toY) / 2];

const trunkOf = ({ inks: { near } }, shoulder, hip) =>
  limb([shoulder, halfway(shoulder, hip), hip], [near.sleeve, near.shorts], 7);

const legsFrom = (kit, hip, knees, ankles, heading) => {
  const { near, far } = kit.inks;
  return {
    far: body(legOf(kit, far, [[hip[0] + 2, hip[1]], knees[0], ankles[0]], heading)),
    near: body(legOf(kit, near, [hip, knees[1], ankles[1]], heading)),
  };
};

const tip = (person, kit) => {
  const legs = legsFrom(kit, [22, 23], [[16, 23], [16, 25]], [[10, 25], [10, 28]], [-1, 0.3]);
  const head = bare(drawHead(person, Direction.RIGHT, kit, { x: 22, y: 21 }, { fall: HairFall.TRAILING }));
  const arm = body(armOf(kit.inks.near, [32, 33], [[6, 5], [10, 11]]));
  return stack(legs.far, legs.near, body(trunkOf(kit, [31, 31], [23, 24])), head, arm);
};

const pike = (kit) => {
  const legs = legsFrom(kit, [26, 27], [[21, 20], [18, 22]], [[17, 14], [12, 18]], [-0.6, -0.8]);
  return stack(body(trunkOf(kit, [30, 38], [27, 28])), legs.far, legs.near);
};

const point = (kit) => {
  const legs = legsFrom(kit, [26, 31], [[28, 23], [25, 23]], [[28, 14], [25, 13]], [0, -1]);
  return stack(body(trunkOf(kit, [27, 42], [27, 34])), legs.far, legs.near);
};

const slip = (kit) => {
  const legs = legsFrom(kit, [26, 42], [[28, 34], [25, 34]], [[28, 25], [25, 24]], [0, -1]);
  return stack(legs.far, legs.near);
};

const atSurface = (grid, step) => lapAround(soakBelow(grid), step);

const STEPS = Object.freeze([
  (person, kit) => atSurface(tip(person, kit), 0),
  (_person, kit) => atSurface(pike(kit), 1),
  (_person, kit) => stack(atSurface(point(kit), 2), bare(FOAM_BURST)),
  (_person, kit) => stack(atSurface(slip(kit), 3), bare(FOAM_BURST)),
  () => soaked(bare(LAST_FOAM)),
]);

export const duckDive = (person, kit, step) => STEPS[step](person, kit);
