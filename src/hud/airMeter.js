import { AirLevel } from '../domain/sea/air.js';
import { AirSource } from '../domain/sea/seaState.js';
import { AIR_ICONS } from './art/airIconShapes.js';
import { createElement } from './elements.js';
import { createHudIcon } from './hudIcons.js';

const FULL = 100;
const NAMES = Object.freeze({ [AirSource.BREATH]: 'Fôlego', [AirSource.TANK]: 'Ar do cilindro' });
const LEVELS = Object.freeze({
  [AirLevel.GOOD]: 'bastante ar',
  [AirLevel.HALF]: 'metade',
  [AirLevel.LOW]: 'pouco ar',
  [AirLevel.LAST]: 'quase no fim',
  [AirLevel.NONE]: 'acabou',
});
const WARNINGS = Object.freeze({ [AirLevel.LOW]: ' · pouco', [AirLevel.LAST]: ' · suba!' });

const createParts = (container, source) => {
  const fill = createElement('span', 'need-fill');
  const track = createElement('span', 'need-track');
  const text = createElement('span', 'stamina-text');
  const icon = createHudIcon(AIR_ICONS[source]);
  icon.className = 'air-icon';
  track.append(fill, text);
  container.replaceChildren(track, icon);
  container.dataset.source = source;
  container.setAttribute('aria-label', NAMES[source]);
  container.setAttribute('aria-valuemin', '0');
  container.setAttribute('aria-valuemax', String(FULL));
  return { fill, text };
};

export const createAirMeter = (container, root) => {
  let shown = { source: null, points: null, level: null };
  let parts = null;

  const hide = () => {
    if (container.hidden) return;
    container.hidden = true;
    delete root.dataset.air;
    shown = { source: null, points: null, level: null };
  };

  const show = ({ source, share, level }) => {
    const points = Math.ceil(share * FULL);
    if (source === shown.source && points === shown.points && level === shown.level) return;
    if (source !== shown.source) parts = createParts(container, source);
    shown = { source, points, level };
    container.hidden = false;
    root.dataset.air = 'true';
    container.dataset.level = level;
    parts.fill.style.width = `${points}%`;
    parts.text.textContent = `${NAMES[source]} ${points}${WARNINGS[level] ?? ''}`;
    container.setAttribute('aria-valuenow', String(points));
    container.setAttribute('aria-valuetext', `${points} de ${FULL}, ${LEVELS[level]}`);
  };

  return { render: (air) => (air === null ? hide() : show(air)) };
};
