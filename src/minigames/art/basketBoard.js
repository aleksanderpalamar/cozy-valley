import { PRODUCE, baskets, countIn } from '../../domain/minigames/baskets.js';
import { part } from '../../people/pixelGrid.js';
import { createBackdrop, createBoardView, createCursor } from './boardFrame.js';
import { PRODUCE_SHAPES } from './pieceShapes.js';

const PANEL = Object.freeze({ width: 52, height: 48 });
const EDGE = 4;
const PER_LINE = 4;
const STEP = Object.freeze({ x: 11, y: 9 });
const FLOOR_Y = 23;
const SIZE = Object.freeze({ width: 3 * PANEL.width + 2 * EDGE, height: PANEL.height + 2 * EDGE });

const BASKET = Object.freeze([
  'bybybybybybybybybybybybybybybybybybybybybybyb',
  'ybybybybybybybybybybybybybybybybybybybybybyby',
  '.ddddddddddddddddddddddddddddddddddddddddddd.',
  '.bbybbybbybbybbybbybbybbybbybbybbybbybbybbyb.',
  '.ybbybbybbybbybbybbybbybbybbybbybbybbybbybbd.',
  '.bbybbybbybbybbybbybbybbybbybbybbybbybbybbyd.',
  '..bbybbybbybbybbybbybbybbybbybbybbybbybbybd..',
  '..ybbybbybbybbybbybbybbybbybbybbybbybbybbyd..',
  '..bbybbybbybbybbybbybbybbybbybbybbybbybbybd..',
  '...ddddddddddddddddddddddddddddddddddddddd...',
]);

const panelAt = (index) => ({ x: EDGE + index * PANEL.width, y: EDGE, ...PANEL });

const listContents = (basket) => PRODUCE.flatMap((kind) => Array(basket[kind]).fill(kind));

const drawBasket = (basket, index) => {
  const { x, y } = panelAt(index);
  return [
    part(x + 4, y + 35, BASKET),
    ...listContents(basket).map((kind, place) =>
      part(
        x + 3 + (place % PER_LINE) * STEP.x,
        y + FLOOR_Y + 2 - Math.floor(place / PER_LINE) * STEP.y,
        PRODUCE_SHAPES[kind],
      ),
    ),
  ];
};

export const createBasketBoard = (play, { isEditing = true } = {}) => {
  const wishes = baskets.wishesOf(play);
  return createBoardView({
    size: SIZE,
    label: 'Três cestas sobre a mesa da feira',
    parts: [
      ...createBackdrop(SIZE, 'p', 'd'),
      ...play.baskets.flatMap(drawBasket),
      ...(isEditing ? createCursor(panelAt(play.cursor)) : []),
    ],
    spots: !isEditing ? [] : wishes.map(({ name, size }, index) => ({
      ...panelAt(index),
      label: `${name}: ${countIn(play.baskets[index])} de ${size}`,
    })),
  });
};
