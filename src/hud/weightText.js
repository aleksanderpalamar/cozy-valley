import { weighStack } from '../domain/load.js';
import { ITEM_WEIGHTS } from '../domain/itemWeights.js';

const GRAMS_PER_KILO = 1_000;

const inKilos = (grams) =>
  (grams / GRAMS_PER_KILO).toLocaleString('pt-BR', { maximumFractionDigits: 1 });

export const formatWeight = (grams) =>
  grams < GRAMS_PER_KILO ? `${grams} g` : `${inKilos(grams)} kg`;

export const formatLoad = ({ weight, capacity }) => `${inKilos(weight)} / ${inKilos(capacity)} kg`;

export const describeWeight = (slot) =>
  `${formatWeight(ITEM_WEIGHTS[slot.itemId])} cada · ${formatWeight(weighStack(slot))} no total`;
