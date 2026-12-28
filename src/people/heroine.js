import { HAIR_STYLES } from './hairStyles.js';
import { FOOT, RAISED_FOOT } from './parts/body.js';
import { RELAXED_ARMS } from './parts/arms.js';
import { FACIAL_HAIR } from './parts/facialHair.js';
import { HEADWEAR, coversHair } from './parts/headwear.js';
import { NECKWEAR } from './parts/neckwear.js';
import { BODIES } from './bodies.js';
import { trimAbove } from './pixelGrid.js';

const HAT_LINE = 9;
const NOTHING_LOOSE = Object.freeze({ front: [], side: [], back: [] });

const tuck = (headwear) => (pieces) =>
  coversHair(headwear) ? pieces.map((piece) => trimAbove(piece, HAT_LINE)) : pieces;

export const createHeroine = ({ physique, look }) => {
  const { hairStyle, facialHair, headwear, neckwear } = look;
  const body = BODIES[physique];
  const beard = FACIAL_HAIR[facialHair];
  const neck = NECKWEAR[neckwear];
  const underHat = tuck(headwear);
  const { front, side, back, behind = [], sideBehind = [], loose = NOTHING_LOOSE } =
    HAIR_STYLES[hairStyle];
  return {
    drop: 0,
    baseline: 0,
    foot: FOOT,
    raisedFoot: RAISED_FOOT,
    arms: RELAXED_ARMS,
    sleeves: body.sleeves,
    mouthInks: beard.mouthInks,
    hat: HEADWEAR[headwear],
    front: {
      behind: underHat(behind),
      torso: body.front.torso,
      face: [...body.front.face, ...beard.front],
      hair: underHat(front),
      over: [...neck.front, ...loose.front],
    },
    side: {
      behind: underHat(sideBehind),
      torso: body.side.torso,
      face: [...body.side.face, ...beard.side],
      hair: underHat(side),
      ear: [],
      over: [...neck.side, ...loose.side],
      windblown: [...neck.windblown, ...loose.side],
    },
    back: {
      ...body.back,
      over: neck.back,
      hair: underHat([...back, ...loose.back]),
    },
  };
};
