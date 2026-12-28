import { UseKind } from '../domain/consume.js';
import { needsCooking } from '../domain/cooking/rawFoods.js';
import { isBeverage } from '../domain/foods.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const GAIN_NAMES = Object.freeze({
  satiety: 'saciedade',
  hydration: 'hidratação',
  stamina: 'energia',
});
const USE_VERBS = Object.freeze({ [UseKind.EAT]: 'Comer', [UseKind.DRINK]: 'Beber', [UseKind.DISCARD]: 'Devolver à terra' });

const DISCARDED = 'A comida estragada voltou para a terra. Na próxima, guarde no baú para conservar.';

export const describeGains = (gains) =>
  Object.entries(GAIN_NAMES)
    .filter(([kind]) => gains[kind] > 0)
    .map(([kind, name]) => `+${gains[kind]} de ${name}`)
    .join(', ');

export const describeOffer = ({ kind, gains, isRaw = false }) => {
  const verb = isRaw ? `${USE_VERBS[kind]} cru` : USE_VERBS[kind];
  return gains === null ? verb : `${verb} (${describeGains(gains)})`;
};

export const warnAboutRaw = (itemId) =>
  `${ITEM_CATALOG[itemId].name} sem cozinhar pode fazer mal. Prepare no fogão de casa ou use de novo para comer assim mesmo.`;

const describeUpset = (itemId) =>
  `${ITEM_CATALOG[itemId].name} sem cozinhar não caiu bem. Você perdeu energia e hidratação.`;

export const describeDrink = ({ gains }) => `Que água boa! ${describeGains(gains)}.`;

export const describeFill = ({ itemId, water, capacity }) =>
  `${ITEM_CATALOG[itemId].name} com ${water} de ${capacity} goles. Um pouco do vale para levar.`;

export const describeMeal = ({ kind, itemId, gains, isUpset = false }) => {
  if (kind === UseKind.DISCARD) return DISCARDED;
  if (isUpset) return describeUpset(itemId);
  if (kind === UseKind.DRINK && !isBeverage(itemId)) return describeDrink({ gains });
  return `${ITEM_CATALOG[itemId].name}, ${needsCooking(itemId) ? 'mesmo sem cozinhar' : 'que delícia'}! ${describeGains(gains)}.`;
};
