import { UseKind } from '../domain/consume.js';
import { isBeverage } from '../domain/foods.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const GAIN_NAMES = Object.freeze({
  satiety: 'saciedade',
  hydration: 'hidratação',
  stamina: 'energia',
});
const USE_VERBS = Object.freeze({ [UseKind.EAT]: 'Comer', [UseKind.DRINK]: 'Beber' });

export const describeGains = (gains) =>
  Object.entries(GAIN_NAMES)
    .filter(([kind]) => gains[kind] > 0)
    .map(([kind, name]) => `+${gains[kind]} de ${name}`)
    .join(', ');

export const describeOffer = ({ kind, gains }) =>
  gains === null ? USE_VERBS[kind] : `${USE_VERBS[kind]} (${describeGains(gains)})`;

export const describeDrink = ({ gains }) => `Que água boa! ${describeGains(gains)}.`;

export const describeFill = ({ itemId, water, capacity }) =>
  `${ITEM_CATALOG[itemId].name} com ${water} de ${capacity} goles. Um pouco do vale para levar.`;

export const describeMeal = ({ kind, itemId, gains }) =>
  kind === UseKind.DRINK && !isBeverage(itemId)
    ? describeDrink({ gains })
    : `${ITEM_CATALOG[itemId].name}, que delícia! ${describeGains(gains)}.`;
