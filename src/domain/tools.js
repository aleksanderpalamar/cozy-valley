import { countItem } from './inventory.js';
import { isDivingGear } from './sea/gearItems.js';
import { isContainer } from './waterContainers.js';

export const isAlreadyOwned = (inventory, itemId) =>
  (isContainer(itemId) || isDivingGear(itemId)) && countItem(inventory, itemId) > 0;
