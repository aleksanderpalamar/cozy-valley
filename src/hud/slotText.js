import { CONTAINERS, isContainer, waterIn } from '../domain/waterContainers.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { describeCanWater, describeCondition } from '../tools/toolMessages.js';

const describeAmount = (slot) =>
  isContainer(slot.itemId)
    ? `${waterIn(slot)} de ${CONTAINERS[slot.itemId].capacity} goles`
    : ([describeCanWater(slot), describeCondition(slot)].filter(Boolean).join(' · ') ||
      String(slot.quantity));

export const describeSlot = (slot) =>
  slot ? `${ITEM_CATALOG[slot.itemId].name}: ${describeAmount(slot)}` : 'Espaço vazio';
