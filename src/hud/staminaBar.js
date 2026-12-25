import { StaminaLevel, staminaLevelOf } from '../domain/stamina.js';
import { MAX_STAMINA } from '../domain/staminaConfig.js';
import { createElement } from './elements.js';

const LEVEL_LABELS = Object.freeze({
  [StaminaLevel.HIGH]: 'disposta',
  [StaminaLevel.MEDIUM]: 'um pouco cansada',
  [StaminaLevel.LOW]: 'cansada',
});

export const createStaminaBar = (container) => {
  if (!container) return { render: () => {} };
  const fill = createElement('span', 'stamina-fill');
  const track = createElement('span', 'stamina-track');
  const text = createElement('span', 'stamina-text');
  let shown = null;

  track.append(fill, text);
  container.replaceChildren(track, createElement('span', 'stamina-face'));
  container.setAttribute('aria-valuemin', '0');
  container.setAttribute('aria-valuemax', String(MAX_STAMINA));

  return {
    render(stamina) {
      const points = Math.round(stamina);
      if (points === shown) return;
      shown = points;
      const level = staminaLevelOf(points);
      container.dataset.level = level;
      fill.style.width = `${(points / MAX_STAMINA) * 100}%`;
      text.textContent = `${points}/${MAX_STAMINA}`;
      container.setAttribute('aria-valuenow', String(points));
      container.setAttribute('aria-valuetext', `${points} de ${MAX_STAMINA}, ${LEVEL_LABELS[level]}`);
    },
  };
};
