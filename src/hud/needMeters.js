import { NeedLevel, needLevelOf } from '../domain/needs.js';
import { MAX_NEED, Need } from '../domain/needsConfig.js';
import { createElement } from './elements.js';

const LEVEL_LABELS = Object.freeze({
  [Need.SATIETY]: Object.freeze({
    [NeedLevel.HIGH]: 'satisfeita',
    [NeedLevel.MEDIUM]: 'aceitaria um lanche',
    [NeedLevel.LOW]: 'com fome',
  }),
  [Need.HYDRATION]: Object.freeze({
    [NeedLevel.HIGH]: 'hidratada',
    [NeedLevel.MEDIUM]: 'aceitaria um gole',
    [NeedLevel.LOW]: 'com sede',
  }),
});

const createMeter = (container, need) => {
  const fill = createElement('span', 'need-fill');
  const track = createElement('span', 'need-track');
  const text = createElement('span', 'stamina-text');
  let shown = null;

  track.append(fill, text);
  container.replaceChildren(track, createElement('span', 'need-icon'));
  container.setAttribute('aria-valuemin', '0');
  container.setAttribute('aria-valuemax', String(MAX_NEED));
  container.addEventListener('animationend', () => {
    container.dataset.restored = 'false';
  });

  return (value) => {
    const points = Math.round(value);
    if (points === shown) return;
    if (shown !== null && points > shown) container.dataset.restored = 'true';
    shown = points;
    const level = needLevelOf(points);
    container.dataset.need = level;
    fill.style.width = `${(points / MAX_NEED) * 100}%`;
    text.textContent = String(points);
    container.setAttribute('aria-valuenow', String(points));
    container.setAttribute(
      'aria-valuetext',
      `${points} de ${MAX_NEED}, ${LEVEL_LABELS[need][level]}`,
    );
  };
};

export const createNeedMeters = (root) => {
  const meters = Object.values(Need).flatMap((need) => {
    const container = root.querySelector(`#${need}`);
    return container ? [[need, createMeter(container, need)]] : [];
  });
  return {
    render: (needs) => meters.forEach(([need, renderMeter]) => renderMeter(needs[need])),
  };
};
