import { waterLevelOf, waterRatioOf } from '../domain/waterLevel.js';
import { createElement } from './elements.js';

export const createWaterBar = (slot) => {
  const bar = createElement('span', 'water-bar');
  const fill = createElement('span', 'water-bar-fill');
  bar.dataset.level = waterLevelOf(slot);
  bar.setAttribute('aria-hidden', 'true');
  fill.style.width = `${waterRatioOf(slot) * 100}%`;
  bar.append(fill);
  return bar;
};
