import { countItem } from '../inventory.js';
import { DIVING_GEAR } from './gearItems.js';

export const hasGear = ({ inventory }, itemId) => countItem(inventory, itemId) > 0;

export const listWorn = (state) => DIVING_GEAR.filter((itemId) => hasGear(state, itemId));
