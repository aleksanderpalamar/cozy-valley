import { ITEM_CATALOG } from '../itemCatalog.js';

export const describeMeal = ({ itemId, gained }) =>
  `${ITEM_CATALOG[itemId].name}, que delícia! +${gained} de energia.`;
