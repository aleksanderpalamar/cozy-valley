import { CONTAINERS, isContainer, waterIn } from '../domain/waterContainers.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { describeFreshness } from '../pantry/freshnessText.js';
import { describeCanWater, describeCondition } from '../tools/toolMessages.js';

const describeAmount = (slot) =>
  isContainer(slot.itemId)
    ? `${waterIn(slot)} de ${CONTAINERS[slot.itemId].capacity} goles`
    : ([describeCanWater(slot), describeCondition(slot)].filter(Boolean).join(' · ') ||
      String(slot.quantity));

const describeDetails = (slot, place) =>
  [describeAmount(slot), describeFreshness(slot, place)].filter(Boolean).join(' · ');

export const describeSlot = (slot, place) =>
  slot ? `${ITEM_CATALOG[slot.itemId].name}: ${describeDetails(slot, place)}` : 'Espaço vazio';
