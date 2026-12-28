import { RAISED_ARMS, RELAXED_ARMS } from '../parts/arms.js';
import { FOOT, RAISED_FOOT } from '../parts/body.js';
import { dye, move, part } from '../pixelGrid.js';

const BASELINE = 2;
const SLEEVE_INKS = Object.freeze({ t: '1', u: '2', v: '3' });
const PLACED_SLEEVES = Object.freeze({ reach: 0, inks: Object.freeze({}) });
const EMPTY = Object.freeze({
  behind: [],
  torso: [],
  face: [],
  hair: [],
  ear: [],
  over: [],
});

const cutSleeve = ({ x, y, rows }, height) =>
  part(x, y, [rows[0], ...rows.slice(1 + height / 2)]);

const placeArms = (reach, height) => {
  const place = (piece, right) =>
    move(dye(cutSleeve(piece, height), SLEEVE_INKS), right, height);
  const spread = ([left, right]) => [place(left, -reach), place(right, reach)];
  return {
    front: spread(RELAXED_ARMS.front),
    back: spread(RELAXED_ARMS.back),
    side: place(RELAXED_ARMS.side, 0),
  };
};

const raiseArms = (reach, height) => {
  const place = (piece, right) => move(dye(piece, SLEEVE_INKS), right, height);
  const spread = ([left, right]) => [place(left, -reach), place(right, reach)];
  return {
    front: spread(RAISED_ARMS.front),
    back: spread(RAISED_ARMS.back),
    side: place(RAISED_ARMS.side, 0),
  };
};

export const createVillager = ({ front, side, back, reach = 0, drop = 0 }) => ({
  drop,
  baseline: BASELINE,
  foot: FOOT,
  raisedFoot: RAISED_FOOT,
  hat: null,
  arms: placeArms(reach, drop),
  raisedArms: raiseArms(reach, drop),
  sleeves: PLACED_SLEEVES,
  front: { ...EMPTY, ...front },
  side: { ...EMPTY, ...side, windblown: side.over ?? EMPTY.over },
  back: { ...EMPTY, ...back },
});
