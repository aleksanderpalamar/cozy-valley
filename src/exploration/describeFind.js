import { FACTS } from '../domain/lore/facts.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

export const describeNotes = (factIds) =>
  `Nova anotação: ${factIds.map((factId) => FACTS[factId].title).join(', ')}`;

export const describeItem = (itemId) => `+1 ${ITEM_CATALOG[itemId].name}`;

export const describeFind = ({ newFacts, itemId }) =>
  [itemId && describeItem(itemId), newFacts.length > 0 && describeNotes(newFacts)]
    .filter(Boolean)
    .join(' · ');
