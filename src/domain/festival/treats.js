import { FailureReason, failure } from '../failureReason.js';
import { nourish } from '../nourishment.js';
import { hasJoined, recordActivity } from './editions.js';
import { openFestival } from './festivalClock.js';
import { ActivityId, Involvement } from './festivalIds.js';

const treat = (activityId, name, comment, nourishment) =>
  Object.freeze({ activityId, name, comment, nourishment: Object.freeze(nourishment) });

const cold = (name, comment, nourishment) => treat(ActivityId.REFRESHMENTS, name, comment, nourishment);
const warm = (name, comment, nourishment) => treat(ActivityId.CAULDRON, name, comment, nourishment);

export const TREATS = Object.freeze({
  watermelon: cold(
    'Fatia de melancia',
    'Tão gelada que os dentes cantam. As sementes vão para um potinho, que Jasmim já pediu.',
    { satiety: 14, hydration: 24, stamina: 8 },
  ),
  coconut: cold('Água de coco', 'Doce de leve, com um fundinho salgado. Combina com o vento.', {
    satiety: 4,
    hydration: 34,
    stamina: 8,
  }),
  tapioca: cold('Tapioca de coco', 'Quentinha por fora, macia por dentro. O coco foi ralado na hora.', {
    satiety: 28,
    hydration: 4,
    stamina: 12,
  }),
  'pine-nut': warm(
    'Caldo de pinhão com couve',
    'O pinhão desmancha, a couve segura. É um caldo que conta a floresta inteira em uma tigela.',
    { satiety: 30, hydration: 20, stamina: 14 },
  ),
  cassava: warm(
    'Caldo de mandioca com ervas',
    'Grosso, claro, com cheiro de quintal. A primeira colher esquenta até a ponta do pé.',
    { satiety: 34, hydration: 18, stamina: 12 },
  ),
  pumpkin: warm(
    'Creme de abóbora com gengibre',
    'Doce no começo, ardidinho no fim. A tigela sai das mãos mais devagar do que entrou.',
    { satiety: 28, hydration: 22, stamina: 14 },
  ),
});

export const listTreats = (activityId) =>
  Object.keys(TREATS).filter((treatId) => TREATS[treatId].activityId === activityId);

export const tasteTreat = (state, treatId) => {
  if (!Object.hasOwn(TREATS, treatId) || openFestival(state) === null) {
    return failure(FailureReason.NOTHING_READY);
  }
  const { activityId, nourishment } = TREATS[treatId];
  if (hasJoined(state, activityId)) return failure(FailureReason.ALREADY_GATHERED);
  const recorded = recordActivity(state, activityId, Involvement.JOINED);
  if (recorded === state) return failure(FailureReason.NOTHING_READY);
  return { ok: true, ...nourish(recorded, nourishment) };
};
