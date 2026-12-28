import { block } from '../../library/art/brushes.js';
import { part } from '../../people/pixelGrid.js';
import { CENTER, GROUND } from './festiveFrame.js';

const HALF_SPAN = 24;
const HIGHEST = 6;
const SAG = 7;
const SPACING = 6;

const heightAt = (x) => Math.round(HIGHEST + SAG * (1 - ((x - CENTER) / HALF_SPAN) ** 2));

const steps = (from, to, every = 1) =>
  Array.from({ length: Math.floor((to - from) / every) + 1 }, (_, index) => from + index * every);

const cord = (ink) =>
  steps(CENTER - HALF_SPAN, CENTER + HALF_SPAN - 1).map((x) => part(x, heightAt(x), [ink]));

const hangAlong = (draw) =>
  steps(CENTER - HALF_SPAN + 2, CENTER + HALF_SPAN - 5, SPACING).flatMap((x, index) =>
    draw(x, heightAt(x + 1) + 1, index),
  );

const flag = (ink, sway) => [ink.repeat(4), ink.repeat(4), sway ? `.${ink.repeat(3)}` : `${ink.repeat(3)}.`, sway ? `..${ink}.` : `.${ink}..`];

const bunting = (inks) => (tick) => [
  ...cord('d'),
  ...hangAlong((x, y, index) => [part(x, y, flag(inks[index % inks.length], (index + tick) % 2 === 1))]),
];

const FLOWERS = Object.freeze(['i', 'y', 'w', 'v']);

const flowerGarland = (tick) => [
  ...cord('t'),
  ...hangAlong((x, y, index) => {
    const ink = FLOWERS[index % FLOWERS.length];
    const drop = (index + tick) % 2;
    return [
      part(x - 1, y - 2, ['l.l.l', 'glglg']),
      part(x, y - 1 + drop, [`.${ink}.`, `${ink}o${ink}`, `.${ink}.`]),
    ];
  }),
];

const BULBS = Object.freeze(['y', 'i', 's', 'l']);

const lightString = (tick) => [
  ...cord('m'),
  ...hangAlong((x, y, index) => {
    const ink = BULBS[index % BULBS.length];
    const heart = (index + tick) % 2 === 0 ? 'w' : ink;
    return [part(x, y, ['.d.', `${ink}${ink}${ink}`, `${ink}${heart}${ink}`, `.${ink}.`])];
  }),
];

const pole = () => [
  block(CENTER - 1, 6, 2, GROUND - 7, 'b'),
  block(CENTER, 6, 1, GROUND - 7, 'd'),
  part(CENTER - 2, 3, ['.yy.', 'yyoo', '.oo.']),
  part(CENTER - 3, GROUND - 3, ['.dddd.', 'dbbbde']),
];

export const HANGING_SHAPES = Object.freeze({
  'festive-pole': pole,
  'flower-garland': flowerGarland,
  'sun-bunting': bunting(['y', 's', 'i', 'w']),
  'harvest-bunting': bunting(['o', 'y', 'r', 'p']),
  'light-string': lightString,
});
