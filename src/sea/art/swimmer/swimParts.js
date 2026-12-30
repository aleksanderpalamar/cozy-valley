import { Physique } from '../../../domain/protagonist/physique.js';
import { move, part } from '../../../people/pixelGrid.js';
import { FIN_RAMP } from './swimKit.js';
import { limb } from './limb.js';

const PRONE_TORSO = Object.freeze({
  [Physique.FEMININE]: part(0, 0, [
    '..vvvvvvvvvv..',
    '.vuuuuuuuuuuv.',
    'uuuuuuuuuuuuuu',
    'uuuuuuuuuuuuuu',
    'uuuuuuuuuuuuuu',
    'tuuuuuuuuuuuut',
    '.tttttttttttt.',
  ]),
  [Physique.MASCULINE]: part(0, 0, [
    '..vvvvvSSSSS..',
    '.vuuuuuQQQQQS.',
    'uuuuuuuvuuQQQQ',
    'uuuuuuuuuuuQQQ',
    'uuuuuuuuuuuQQQ',
    'tuuuuuuuQQQQQP',
    '.ttttttPPPPPP.',
  ]),
});

const TANK = part(0, 0, [
  '.kkkkkkkkk..',
  'k788888887kk',
  'k7777777779k',
  'k999999999kk',
  '.kkkkkkkkk..',
]);
const LANTERN = part(-1, -1, ['kkkk', 'k44k', 'k48k', 'kkkk']);

const lean = ({ x, y, rows }, slope) => {
  const width = rows[0].length;
  return Array.from({ length: width }, (_, index) =>
    part(x + index, y + Math.round((width / 2 - index) * slope), rows.map((row) => row[index])),
  );
};

export const proneTorso = ({ physique, dress }, { x, y }, slope) => dress(lean(move(PRONE_TORSO[physique], x, y), slope));

export const proneTank = ({ hasTank }, { x, y }) => (hasTank ? [move(TANK, x, y)] : []);

export const lanternAt = ({ hasLantern }, [x, y]) => (hasLantern ? [move(LANTERN, Math.round(x), Math.round(y))] : []);

export const flipDown = ({ x, y, rows }) => part(x, -y - rows.length, [...rows].reverse());

const reach = ([x, y], length, [dx, dy]) => [x + dx * length, y + dy * length];

export const armOf = (inks, shoulder, [elbow, hand]) => {
  const at = ([x, y]) => [shoulder[0] + x, shoulder[1] + y];
  return limb([shoulder, at(elbow), at(hand)], [inks.sleeve, inks.skin]);
};

export const legOf = ({ hasFins }, inks, [hip, knee, ankle], heading, finWidth = 3) => {
  const leg = limb([hip, knee, ankle], [inks.shorts, inks.skin]);
  if (!hasFins) return [leg, limb([ankle, reach(ankle, 2, heading)], [inks.skin], 2)];
  return [leg, limb([reach(ankle, 1, heading), reach(ankle, 5, heading)], [FIN_RAMP], finWidth)];
};
