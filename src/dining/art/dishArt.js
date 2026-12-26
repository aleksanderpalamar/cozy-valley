import { Course, DISHES } from '../../domain/dining/dishes.js';
import { compose } from '../../people/pixelGrid.js';
import { block, put, sprite } from '../../library/art/brushes.js';
import { DISH_SPRITES, HOT_DISHES } from './dishSprites.js';

export const DISH_SIZE = Object.freeze({ width: 32, height: 24 });

const TABLE_ROW = 17;
const CHECK = 4;
const FORK = sprite('h.h.h', 'h.h.h', 'hhhhh', '..h..', '..h..', '..a..', '..a..');
const SPOON = sprite('.hh.', 'hwhh', 'hhhh', '.hh.', '.hh.', '.aa.', '.aa.');

const CLOTHS = Object.freeze({
  [Course.MEAL]: 'i',
  [Course.SNACK]: 'y',
  [Course.DRINK]: 's',
});

const { width: WIDTH, height: HEIGHT } = DISH_SIZE;

const drawCloth = (ink) =>
  Array.from({ length: (WIDTH / CHECK) * 2 }, (_, index) => {
    const row = Math.floor(index / (WIDTH / CHECK));
    const column = index % (WIDTH / CHECK);
    const isInked = (row + column) % 2 === 0;
    return block(column * CHECK, TABLE_ROW + row * CHECK, CHECK, CHECK, isInked ? ink : 'w');
  });

const STEAM = Object.freeze(['..w...w', '.w...w.', '.ww..ww', '..w...w', '.w...w.']);

const topOf = (rows) => HEIGHT - 2 - rows.length;

const center = (rows) => put(rows, Math.floor((WIDTH - rows[0].length) / 2), topOf(rows));

const drawSteam = (itemId) =>
  HOT_DISHES.includes(itemId)
    ? [put(STEAM, 12, topOf(DISH_SPRITES[itemId]) - STEAM.length)]
    : [];

const drawCutlery = (course) =>
  course === Course.DRINK ? [] : [put(FORK, 0, 12), put(SPOON, WIDTH - 6, 12)];

export const drawDish = (itemId) => {
  const { course } = DISHES[itemId];
  return compose(DISH_SIZE, [
    block(0, 0, WIDTH, HEIGHT, 'b'),
    ...drawCloth(CLOTHS[course]),
    ...drawCutlery(course),
    ...drawSteam(itemId),
    center(DISH_SPRITES[itemId]),
  ]);
};
