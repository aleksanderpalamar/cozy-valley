import { ART_PALETTE } from '../library/art/inks.js';
import { createCanvas } from '../people/peopleCanvas.js';
import { paintGrid } from '../people/paintPeople.js';
import { compose, part } from '../people/pixelGrid.js';
import { HUD_ICONS, HUD_ICON_SIZE } from './art/hudIconShapes.js';

const SIZE = Object.freeze({ width: HUD_ICON_SIZE, height: HUD_ICON_SIZE });

export const createHudIcon = (rows) => {
  const { canvas, context } = createCanvas('hud-button-icon', SIZE);
  canvas.setAttribute('aria-hidden', 'true');
  if (context !== null) paintGrid(context, compose(SIZE, [part(0, 0, rows)]), ART_PALETTE);
  return canvas;
};

export const drawHudIcons = (root) =>
  Object.entries(HUD_ICONS).forEach(([buttonId, rows]) =>
    root.querySelector(`#${buttonId}`)?.prepend(createHudIcon(rows)),
  );
