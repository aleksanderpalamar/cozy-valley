import { Direction } from '../../../domain/direction.js';
import { part } from '../../../people/pixelGrid.js';
import { HairFall, drawHead } from './swimHead.js';
import { bare, body, lapAround, soakBelow, stack } from './swimLayers.js';
import { armOf, lanternAt, legOf, proneTank, proneTorso } from './swimParts.js';
import { TURN } from './swimFrame.js';

export const STROKE_STEPS = 8;
const KICKS = 2;
const BACKWARD = Object.freeze([-1, 0]);
const FAR = Object.freeze({ x: 2, y: -3 });

const BREASTSTROKE = Object.freeze([
  [[9, -1], [18, -1]],
  [[9, 1], [17, 3]],
  [[8, 3], [13, 8]],
  [[6, 5], [5, 11]],
  [[2, 6], [-3, 8]],
  [[-5, 3], [-11, 3]],
  [[-3, 5], [3, 7]],
  [[4, 4], [11, 4]],
]);
const PITCH = Object.freeze([0, 0, 0.05, 0.12, 0.12, 0.05, 0, 0]);

const CRAWL = Object.freeze([
  [[9, -1], [17, 0]],
  [[9, 3], [15, 6]],
  [[6, 6], [6, 11]],
  [[-2, 6], [-5, 10]],
  [[-6, 2], [-12, 2]],
  [[-6, -7], [-12, -2]],
  [[-2, -12], [6, -15]],
  [[8, -8], [16, -6]],
]);

const SPLASHES = Object.freeze([
  part(1, 23, ['..*...*.', '*...+...', '..*...*.', '.+*.*..+']),
  part(0, 22, ['....*....', '.*....*..', '...+*....', '.*.*..+*.']),
]);

const kickAt = (step, side) => {
  const phase = ((step + 0.5) / STROKE_STEPS) * TURN * KICKS;
  return { knee: side * Math.sin(phase) * 1.8, ankle: side * Math.sin(phase - 1) * 4 };
};

const legAt = (kit, inks, [x, y], { knee, ankle }) =>
  legOf(kit, inks, [[x, y], [x - 6, y + knee], [x - 11, y + ankle]], BACKWARD);

const drawBody = (person, kit, { shoulder, headAt, arm, farArm, step, slope, isBlinking }) => {
  const [x, y] = shoulder;
  const hip = [x - 13, y + Math.round(slope * 13)];
  const { near, far } = kit.inks;
  const farShoulder = [x + FAR.x, y + FAR.y + 1];
  return {
    far: body(
      armOf(far, farShoulder, farArm),
      legAt(kit, far, [hip[0] + 1, hip[1]], kickAt(step, -1)),
    ),
    trunk: body(
      legAt(kit, near, hip, kickAt(step, 1)),
      proneTorso(kit, { x: x - 13, y: y - 4 }, slope),
    ),
    tank: bare(proneTank(kit, { x: x - 13, y: y - 9 + Math.round(slope * 6) })),
    head: bare(drawHead(person, Direction.RIGHT, kit, headAt, { isBlinking, fall: HairFall.TRAILING })),
    arm: body(armOf(near, [x, y + 1], arm)),
    lantern: bare(lanternAt(kit, [x + arm[1][0] + 1, y + arm[1][1]])),
  };
};

export const swimAcross = (person, kit, step) => {
  const arm = BREASTSTROKE[step];
  const layers = drawBody(person, kit, {
    shoulder: [31, 26],
    headAt: { x: 22, y: 5 },
    arm,
    farArm: arm,
    step,
    slope: PITCH[step],
    isBlinking: false,
  });
  return stack(layers.far, layers.trunk, layers.tank, layers.head, layers.arm, layers.lantern);
};

export const crawlAcross = (person, kit, step) => {
  const layers = drawBody(person, kit, {
    shoulder: [31, 30],
    headAt: { x: 22, y: 11 },
    arm: CRAWL[step],
    farArm: CRAWL[(step + STROKE_STEPS / 2) % STROKE_STEPS],
    step,
    slope: 0.08,
    isBlinking: step === 2,
  });
  const figure = stack(layers.far, layers.trunk, layers.tank, layers.head, layers.arm, layers.lantern);
  return stack(lapAround(soakBelow(figure), step), bare(SPLASHES[step % SPLASHES.length]));
};
