import { LoadLevel } from '../domain/load.js';
import { createElement } from './elements.js';
import { formatLoad } from './weightText.js';

const LEVEL_LABELS = Object.freeze({
  [LoadLevel.LIGHT]: 'leve',
  [LoadLevel.HEAVY]: 'pesada',
  [LoadLevel.FULL]: 'quase cheia',
  [LoadLevel.OVER]: 'acima do limite',
});

export const createLoadMeter = (title, load) => {
  const { weight, capacity, level } = load;
  const meter = createElement('div', 'load-meter');
  const track = createElement('span', 'load-track');
  const fill = createElement('span', 'load-fill');
  fill.style.width = `${Math.min(100, (weight / capacity) * 100)}%`;
  track.append(fill);
  meter.dataset.level = level;
  meter.append(
    createElement('span', 'load-title', title),
    track,
    createElement('span', 'load-text', `${formatLoad(load)} · ${LEVEL_LABELS[level]}`),
  );
  return meter;
};
