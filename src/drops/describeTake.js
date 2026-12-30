import { ITEM_CATALOG } from '../itemCatalog.js';

const nameOf = (itemId) => ITEM_CATALOG[itemId].name;

export const labelDrop = ({ itemId, quantity }) =>
  `Pegar: ${nameOf(itemId)}${quantity > 1 ? ` (${quantity})` : ''}`;

export const describeTake = ({ itemId, moved, left }) =>
  left > 0
    ? `+${moved} ${nameOf(itemId)}. O resto não coube na mochila.`
    : `+${moved} ${nameOf(itemId)}`;
