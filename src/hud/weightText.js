import { weighStack } from '../domain/load.js';
import { ITEM_WEIGHTS } from '../domain/itemWeights.js';
import { describeCanWater, describeCondition } from '../tools/toolMessages.js';
import { CONTAINERS, isContainer, waterIn } from '../domain/waterContainers.js';

const GRAMS_PER_KILO = 1_000;

const inKilos = (grams) =>
  (grams / GRAMS_PER_KILO).toLocaleString('pt-BR', { maximumFractionDigits: 1 });

export const formatWeight = (grams) =>
  grams < GRAMS_PER_KILO ? `${grams} g` : `${inKilos(grams)} kg`;

export const formatLoad = ({ weight, capacity }) => `${inKilos(weight)} / ${inKilos(capacity)} kg`;

const describeContent = (slot) =>
  isContainer(slot.itemId)
    ? `${waterIn(slot)} de ${CONTAINERS[slot.itemId].capacity} goles`
    : `${formatWeight(ITEM_WEIGHTS[slot.itemId])} cada`;

export const describeWeight = (slot) => {
  const condition = describeCondition(slot);
  if (condition !== null) {
    const parts = [formatWeight(weighStack(slot)), describeCanWater(slot), `Durabilidade ${condition}`];
    return parts.filter(Boolean).join(' · ');
  }
  return `${describeContent(slot)} · ${formatWeight(weighStack(slot))} no total`;
};
