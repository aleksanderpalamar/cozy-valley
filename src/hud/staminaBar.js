import { StaminaLevel, staminaLevelOf } from '../domain/stamina.js';
import { MAX_STAMINA } from '../domain/staminaConfig.js';
import { createSheetCanvas } from '../people/peopleCanvas.js';
import { HeroineSheet } from '../people/heroineSheets.js';
import { createElement } from './elements.js';

const LEVEL_LABELS = Object.freeze({
  [StaminaLevel.HIGH]: 'com disposição',
  [StaminaLevel.MEDIUM]: 'com um pouco de cansaço',
  [StaminaLevel.LOW]: 'com cansaço',
});

export const createStaminaBar = (container) => {
  if (!container) return { render: () => {}, dress: () => {} };
  const fill = createElement('span', 'stamina-fill');
  const track = createElement('span', 'stamina-track');
  const text = createElement('span', 'stamina-text');
  const face = createElement('span', 'stamina-face');
  const { canvas, draw } = createSheetCanvas(HeroineSheet.FACES, 'stamina-faces');
  let shown = null;

  track.append(fill, text);
  face.append(canvas);
  container.replaceChildren(track, face);
  container.setAttribute('aria-valuemin', '0');
  container.setAttribute('aria-valuemax', String(MAX_STAMINA));

  return {
    dress(protagonist) {
      draw(protagonist);
      container.setAttribute('aria-label', `Energia de ${protagonist.name}`);
    },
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
