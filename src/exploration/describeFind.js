import { FACTS } from '../domain/lore/facts.js';
import { MOMENTS } from '../domain/lore/moments.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

export const describeNotes = (factIds) =>
  `Nova anotação: ${factIds.map((factId) => FACTS[factId].title).join(', ')}`;

export const describeMoment = (momentId) => `Momento guardado: ${MOMENTS[momentId].title}`;

export const describeItem = (itemId) => `+1 ${ITEM_CATALOG[itemId].name}`;

export const describeFind = ({ newFacts, itemId }) =>
  [itemId && describeItem(itemId), newFacts.length > 0 && describeNotes(newFacts)]
    .filter(Boolean)
    .join(' · ');
