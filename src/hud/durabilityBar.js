import { conditionOf, maxDurabilityOf } from '../domain/durability.js';
import { createElement } from './elements.js';

export const createDurabilityBar = (slot) => {
  const bar = createElement('span', 'durability');
  const fill = createElement('span', 'durability-fill');
  bar.dataset.condition = conditionOf(slot);
  bar.setAttribute('aria-hidden', 'true');
  fill.style.width = `${(slot.durability / maxDurabilityOf(slot.itemId)) * 100}%`;
  bar.append(fill);
  return bar;
};
