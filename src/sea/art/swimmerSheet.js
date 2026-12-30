import { Direction } from '../../domain/direction.js';
import { ItemId } from '../../domain/items.js';
import { Headwear } from '../../domain/protagonist/lookCatalog.js';
import { createHeroine } from '../../people/heroine.js';
import { FACINGS } from '../../people/heroineSheets.js';
import { LOWERED_ARMS, RAISED_ARMS } from '../../people/parts/arms.js';
import { compose, crop, mirror, move, overlay } from '../../people/pixelGrid.js';
import { PERSON_FRAME, Step, standFacing } from '../../people/poses.js';
import { FIN, GLASS, LANTERNS, MASKS, RAISED_FIN, SUIT_DYE, TANKS } from './gearParts.js';

export const SWIM_FRAME = Object.freeze({ width: 40, height: 34 });
export const SWIMMER_SHEET = Object.freeze({ frame: SWIM_FRAME, columns: 4, count: 16 });

const MARGIN = (SWIM_FRAME.width - PERSON_FRAME.width) / 2;
const PRONE_AT = Object.freeze({ x: 3, y: 4 });
const SKIN = Object.freeze(['c', 'b', 'a']);
const GLASS_INK = '5';

const tintGlass = (grid, facing) => {
  const glass = GLASS[facing];
  if (glass === undefined) return grid;
  const { left, right, top, bottom } = glass;
  const cells = grid.cells.map((cell, index) => {
    const [x, y] = [index % grid.width, Math.floor(index / grid.width)];
    const isGlass = x >= left && x <= right && y >= top && y <= bottom;
    return isGlass && SKIN.includes(cell) ? GLASS_INK : cell;
  });
  return { ...grid, cells };
};

const dyeSuit = (grid) => ({ ...grid, cells: grid.cells.map((cell) => SUIT_DYE[cell] ?? cell) });

const wear = (grid, piece) => overlay(grid, compose(grid, [piece]));

const DRESSING = Object.freeze([
  Object.freeze({ itemId: ItemId.DIVING_SUIT, dress: dyeSuit }),
  Object.freeze({ itemId: ItemId.AIR_TANK, dress: (grid, facing) => wear(grid, TANKS[facing]) }),
  Object.freeze({ itemId: ItemId.DIVING_MASK, dress: (grid, facing) => wear(tintGlass(grid, facing), MASKS[facing]) }),
  Object.freeze({ itemId: ItemId.SEA_LANTERN, dress: (grid, facing) => wear(grid, LANTERNS[facing]) }),
]);

const dressIn = (gear) => (grid, facing) =>
  DRESSING.filter(({ itemId }) => gear.includes(itemId)).reduce((worn, { dress }) => dress(worn, facing), grid);

const place = (grid, { x, y }) =>
  compose(SWIM_FRAME, [move(crop(grid, { x: 0, y: 0, columns: grid.width, rows: grid.height }), x, y)]);

const layDown = ({ width, height, cells }) => ({
  width: height,
  height: width,
  cells: Array.from({ length: width * height }, (_, index) => {
    const [x, y] = [index % height, Math.floor(index / height)];
    return cells[(height - 1 - x) * width + y];
  }),
});

const drawFacing = (person, dress, facing) => {
  const stand = (arms, step, isBlinking = false) => dress(standFacing({ ...person, arms }, facing, step, isBlinking), facing);
  const isSide = facing === Direction.RIGHT;
  const swim = (step) => {
    const figure = stand(RAISED_ARMS, step);
    return isSide ? place(layDown(figure), PRONE_AT) : place(figure, { x: MARGIN, y: 0 });
  };
  return [
    swim(Step.LEFT),
    swim(Step.RIGHT),
    place(stand(LOWERED_ARMS, Step.STILL), { x: MARGIN, y: 0 }),
    place(stand(LOWERED_ARMS, Step.STILL, true), { x: MARGIN, y: 0 }),
  ];
};

const createDiver = ({ physique, look }, gear) => {
  const person = createHeroine({ physique, look: { ...look, headwear: Headwear.NONE } });
  return gear.includes(ItemId.FINS) ? { ...person, foot: FIN, raisedFoot: RAISED_FIN } : person;
};

export const drawSwimmer = (protagonist, gear) => {
  const diver = createDiver(protagonist, gear);
  const dress = dressIn(gear);
  return FACINGS.flatMap((facing) =>
    facing === Direction.LEFT
      ? drawFacing(diver, dress, Direction.RIGHT).map(mirror)
      : drawFacing(diver, dress, facing),
  );
};
