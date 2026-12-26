import { ART_PALETTE } from '../library/art/inks.js';
import { SKETCHES } from '../library/art/signSketches.js';
import { SKETCH_NAMES } from '../journal/sketchNames.js';
import { paintGrid } from '../people/paintPeople.js';
import { compose, part } from '../people/pixelGrid.js';
import { createCanvas } from '../people/peopleCanvas.js';
import { createElement } from './elements.js';

const toGrid = (rows) => compose({ width: rows[0].length, height: rows.length }, [part(0, 0, rows)]);

const createSketch = (sketchId) => {
  const grid = toGrid(SKETCHES[sketchId]);
  const { canvas, context } = createCanvas('sketch', grid);
  canvas.style.setProperty('--sketch-width', grid.width);
  if (context !== null) paintGrid(context, grid, ART_PALETTE);
  return canvas;
};

const createFigure = (sketchId, isNamed) => {
  const figure = createElement('span', 'sketch-figure');
  const name = SKETCH_NAMES[sketchId];
  figure.append(createSketch(sketchId));
  if (isNamed) figure.append(createElement('span', 'sketch-name', name));
  return figure;
};

export const createSketches = (sketchIds, { isStack = false, isNamed = false } = {}) => {
  const list = createElement('span', 'sketches');
  const direction = isStack ? 'de cima para baixo' : 'da esquerda para a direita';
  list.dataset.stack = String(isStack);
  list.setAttribute('role', 'img');
  list.setAttribute('aria-label', `Desenhos, ${direction}: ${sketchIds.map((id) => SKETCH_NAMES[id]).join(', ')}`);
  list.append(...sketchIds.map((sketchId) => createFigure(sketchId, isNamed)));
  return list;
};
