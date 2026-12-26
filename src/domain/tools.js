import { countItem } from './inventory.js';
import { isContainer } from './waterContainers.js';

export const isAlreadyOwned = (inventory, itemId) =>
  isContainer(itemId) && countItem(inventory, itemId) > 0;
