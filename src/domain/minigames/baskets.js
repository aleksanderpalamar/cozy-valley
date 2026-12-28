import { isPlayOf, roundOf } from './playChecks.js';

export const Produce = Object.freeze({ PUMPKIN: 'pumpkin', TURNIP: 'turnip', KALE: 'kale' });
export const PRODUCE = Object.freeze(Object.values(Produce));
export const RuleKind = Object.freeze({ PART: 'part', TIMES: 'times', SAME: 'same', NONE: 'none' });

const { PUMPKIN, TURNIP, KALE } = Produce;

const part = (kind, divisor) => Object.freeze({ type: RuleKind.PART, kind, divisor });
const times = (kind, by, of) => Object.freeze({ type: RuleKind.TIMES, kind, by, of });
const same = (...kinds) => Object.freeze({ type: RuleKind.SAME, kinds: Object.freeze(kinds) });
const none = (kind) => Object.freeze({ type: RuleKind.NONE, kind });

const wish = (name, size, ...rules) => Object.freeze({ name, size, rules: Object.freeze(rules) });
const stockOf = (pumpkin, turnip, kale) => Object.freeze({ pumpkin, turnip, kale });
const round = (stock, ...baskets) => Object.freeze({ stock, baskets: Object.freeze(baskets) });

const LIGHTHOUSE = 'Cesta do farol';
const RUINS = 'Cesta das ruínas';
const PLAZA = 'Cesta da praça';

export const BASKET_ROUNDS = Object.freeze([
  round(
    stockOf(4, 6, 5),
    wish(LIGHTHOUSE, 6, part(TURNIP, 2), times(KALE, 2, PUMPKIN)),
    wish(RUINS, 4, none(PUMPKIN), same(TURNIP, KALE)),
    wish(PLAZA, 5, times(PUMPKIN, 3, TURNIP), same(TURNIP, KALE)),
  ),
  round(
    stockOf(4, 6, 7),
    wish(LIGHTHOUSE, 8, part(PUMPKIN, 4), same(TURNIP, KALE)),
    wish(RUINS, 3, same(PUMPKIN, TURNIP, KALE)),
    wish(PLAZA, 6, part(KALE, 2), times(TURNIP, 2, PUMPKIN)),
  ),
  round(
    stockOf(5, 7, 3),
    wish(LIGHTHOUSE, 5, none(KALE), times(TURNIP, 4, PUMPKIN)),
    wish(RUINS, 6, part(KALE, 3), same(PUMPKIN, TURNIP)),
    wish(PLAZA, 4, part(PUMPKIN, 2), same(TURNIP, KALE)),
  ),
]);

const EMPTY = Object.freeze({ [PUMPKIN]: 0, [TURNIP]: 0, [KALE]: 0 });

const isRuleMet = (basket, size, rule) => {
  switch (rule.type) {
    case RuleKind.PART:
      return basket[rule.kind] * rule.divisor === size;
    case RuleKind.TIMES:
      return basket[rule.kind] === rule.by * basket[rule.of];
    case RuleKind.SAME:
      return new Set(rule.kinds.map((kind) => basket[kind])).size === 1;
    default:
      return basket[rule.kind] === 0;
  }
};

export const countIn = (basket) => PRODUCE.reduce((total, kind) => total + basket[kind], 0);

const isRight = (basket, { size, rules }) =>
  countIn(basket) === size && rules.every((rule) => isRuleMet(basket, size, rule));

const leftOf = ({ variant, baskets }) =>
  Object.fromEntries(
    PRODUCE.map((kind) => [
      kind,
      BASKET_ROUNDS[variant].stock[kind] - baskets.reduce((total, basket) => total + basket[kind], 0),
    ]),
  );

const change = (play, basket) => ({ ...play, baskets: play.baskets.with(play.cursor, basket) });

const isBasket = (basket) =>
  typeof basket === 'object' &&
  basket !== null &&
  PRODUCE.every((kind) => Number.isInteger(basket[kind]) && basket[kind] >= 0);

const select = (play, index) => (index in play.baskets ? { ...play, cursor: index } : play);

export const baskets = Object.freeze({
  start(turn) {
    const variant = roundOf(BASKET_ROUNDS, turn);
    return { variant, baskets: BASKET_ROUNDS[variant].baskets.map(() => ({ ...EMPTY })), cursor: 0 };
  },
  wishesOf: ({ variant }) => BASKET_ROUNDS[variant].baskets,
  leftOf,
  add(play, kind) {
    if (leftOf(play)[kind] === 0) return play;
    const basket = play.baskets[play.cursor];
    return change(play, { ...basket, [kind]: basket[kind] + 1 });
  },
  empty: (play) => change(play, { ...EMPTY }),
  select,
  step: (play) => select(play, (play.cursor + 1) % play.baskets.length),
  findMistakes: ({ variant, baskets: filled }) =>
    BASKET_ROUNDS[variant].baskets.flatMap((wanted, index) => (isRight(filled[index], wanted) ? [] : [index])),
  isReady: ({ baskets: filled }) => filled.some((basket) => countIn(basket) > 0),
  isPlay: (play) =>
    isPlayOf(play, BASKET_ROUNDS) &&
    Array.isArray(play.baskets) &&
    play.baskets.length === BASKET_ROUNDS[play.variant].baskets.length &&
    play.baskets.every(isBasket) &&
    Number.isInteger(play.cursor) &&
    play.cursor in play.baskets &&
    PRODUCE.every((kind) => leftOf(play)[kind] >= 0),
});
