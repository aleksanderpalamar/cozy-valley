import { Headwear } from '../domain/protagonist/lookCatalog.js';
import { HAIR_STYLES } from './hairStyles.js';
import { FOOT, RAISED_FOOT } from './parts/body.js';
import { RELAXED_ARMS } from './parts/arms.js';
import { LEAF } from './parts/ornaments.js';
import { BLOWN_SCARF_KNOT, SCARF, SCARF_END, SCARF_KNOT } from './parts/scarf.js';
import { BODIES } from './bodies.js';

const HATS = Object.freeze({ [Headwear.LEAF]: LEAF, [Headwear.NONE]: null });
const NOTHING_LOOSE = Object.freeze({ front: [], side: [], back: [] });

export const createHeroine = ({ physique, hairStyle, headwear }) => {
  const body = BODIES[physique];
  const { front, side, back, behind = [], sideBehind = [], loose = NOTHING_LOOSE } =
    HAIR_STYLES[hairStyle];
  return {
    drop: 0,
    baseline: 0,
    foot: FOOT,
    raisedFoot: RAISED_FOOT,
    arms: RELAXED_ARMS,
    sleeves: body.sleeves,
    hat: HATS[headwear],
    front: {
      behind,
      ...body.front,
      hair: front,
      over: [SCARF, SCARF_END, ...loose.front],
    },
    side: {
      behind: sideBehind,
      ...body.side,
      hair: side,
      ear: [],
      over: [SCARF, SCARF_KNOT, ...loose.side],
      windblown: [SCARF, BLOWN_SCARF_KNOT, ...loose.side],
    },
    back: {
      ...body.back,
      over: [SCARF],
      hair: [...back, ...loose.back],
    },
  };
};
