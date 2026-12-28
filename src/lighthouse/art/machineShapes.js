import { block, put } from '../../library/art/brushes.js';
import { CENTER, GROUND } from './canvasSize.js';
import { disc } from './raster.js';

const TEETH = 12;
const LOST_ARC = Object.freeze([-3, -1.4]);
const PHASES = 4;

const isLost = (angle) => angle > LOST_ARC[0] && angle < LOST_ARC[1];

const gear = (x, y, radius, teeth, phase, { isBroken = false, inks }) => {
  const [light, body, shade] = inks;
  return disc(x, y, radius, radius, ({ x: right, y: down }) => {
    const distance = Math.hypot(right, down);
    const angle = Math.atan2(down, right);
    const tooth = Math.cos((angle + phase) * teeth) > 0;
    if (distance > radius - 3) return tooth && !(isBroken && isLost(angle)) ? body : null;
    if (distance > radius - 5) return right + down < 0 ? light : body;
    if (distance > radius - 7) return shade;
    if (distance < 4) return distance < 2 ? 'm' : light;
    const spoke = Math.abs(Math.sin((angle + phase) * 2)) * distance;
    return spoke < 2.2 ? body : null;
  });
};

const IRON = Object.freeze(['h', 'a', 'n']);
const COPPER = Object.freeze(['y', 'o', 'd']);

const frame = () => [
  block(CENTER - 31, GROUND - 6, 62, 6, 'd'),
  block(CENTER - 31, GROUND - 6, 62, 2, 'b'),
  block(CENTER - 29, GROUND - 58, 4, 53, 'b'),
  block(CENTER - 29, GROUND - 58, 1, 53, 'y'),
  block(CENTER + 25, GROUND - 58, 4, 53, 'b'),
  block(CENTER + 25, GROUND - 58, 1, 53, 'y'),
  block(CENTER - 31, GROUND - 61, 62, 4, 'b'),
  block(CENTER - 31, GROUND - 61, 62, 1, 'y'),
];

const weight = (y) => [
  block(CENTER + 19, GROUND - 57, 1, y, 'p'),
  put(['.aaaa.', 'ahaaan', 'ahaaan', 'ahaaan', 'aaaann', '.nnnn.'], CENTER + 17, GROUND - 57 + y),
];

const gearWorks = (state) => {
  const isBroken = state === 0;
  const phase = isBroken ? 0 : ((state - 1) / PHASES) * ((2 * Math.PI) / TEETH);
  return [
    ...frame(),
    ...weight(isBroken ? 44 : 20),
    gear(CENTER - 6, GROUND - 31, 21, TEETH, phase, { isBroken, inks: IRON }),
    isBroken
      ? gear(CENTER + 12, GROUND - 9, 9, 6, 0.2, { inks: COPPER })
      : gear(CENTER + 16, GROUND - 17, 9, 6, -phase * 2 + 0.26, { inks: COPPER }),
  ];
};

const oilTank = (state) => [
  block(CENTER - 13, GROUND - 4, 4, 4, 'e'),
  block(CENTER + 9, GROUND - 4, 4, 4, 'e'),
  disc(CENTER, GROUND - 30, 13, 4, ({ y }) => (y < 0 ? 'y' : 'o')),
  block(CENTER - 13, GROUND - 30, 27, 26, 'o'),
  block(CENTER - 13, GROUND - 30, 3, 26, 'y'),
  block(CENTER + 9, GROUND - 30, 5, 26, 'd'),
  block(CENTER - 13, GROUND - 25, 27, 1, 'd'),
  block(CENTER - 13, GROUND - 9, 27, 1, 'd'),
  disc(CENTER, GROUND - 30, 12, 3, ({ reach }) => (reach > 0.8 ? 'y' : 'b')),
  block(CENTER - 2, GROUND - 37, 4, 6, 'd'),
  block(CENTER - 4, GROUND - 38, 8, 2, 'a'),
  block(CENTER - 4, GROUND - 23, 7, 13, 'k'),
  block(CENTER - 3, GROUND - 22, 5, 11, 'n'),
  ...(state === 0
    ? [block(CENTER - 3, GROUND - 12, 5, 1, 'd')]
    : [block(CENTER - 3, GROUND - 20, 5, 9, 'y'), block(CENTER - 3, GROUND - 20, 5, 1, 'w'), block(CENTER - 2, GROUND - 16, 1, 1, 'w'), block(CENTER, GROUND - 14, 1, 1, 'w')]),
  put(['aah', '.ah', '.a.'], CENTER + 14, GROUND - 12),
];

export const MACHINE_SHAPES = Object.freeze({
  'gear-works': gearWorks,
  'oil-tank': oilTank,
});
