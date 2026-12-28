import { ART_PALETTE } from '../library/art/inks.js';
import { createCanvas } from '../people/peopleCanvas.js';
import { paintGrid } from '../people/paintPeople.js';
import { createButton, createElement } from './elements.js';

const share = (part, whole) => `${(part / whole) * 100}%`;

const createSpot = ({ x, y, width, height, label }, size, onPick) => {
  const spot = createButton('board-spot', onPick);
  spot.setAttribute('aria-label', label);
  Object.assign(spot.style, {
    left: share(x, size.width),
    top: share(y, size.height),
    width: share(width, size.width),
    height: share(height, size.height),
  });
  return spot;
};

export const createBoard = ({ size, spots, label, draw }, onSpot) => {
  const board = createElement('div', 'game-board');
  board.style.setProperty('--board-ratio', `${size.width} / ${size.height}`);
  board.style.setProperty('--board-shape', `${size.width / size.height}`);
  const { canvas, context } = createCanvas('game-board-art', size);
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  if (context !== null) paintGrid(context, draw(), ART_PALETTE);
  board.append(canvas, ...spots.map((spot, index) => createSpot(spot, size, () => onSpot(index))));
  return board;
};

export const createPicture = (grid) => {
  const { canvas, context } = createCanvas('option-picture', grid);
  canvas.setAttribute('aria-hidden', 'true');
  if (context !== null) paintGrid(context, grid, ART_PALETTE);
  return canvas;
};
