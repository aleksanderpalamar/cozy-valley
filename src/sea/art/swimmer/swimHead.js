import { Direction } from '../../../domain/direction.js';
import * as head from '../../../people/parts/head.js';
import { compose, crop, move, outline, overlay } from '../../../people/pixelGrid.js';
import { PERSON_FRAME } from '../../../people/poses.js';
import { GLASS, MASKS } from '../gearParts.js';

const INK = 'k';
const GLASS_INK = '5';
const SKIN = Object.freeze(['a', 'b', 'c']);
const CHIN = 22;
const EYES_GAP = 6;
const SIDE_EYE_SHIFT = 7;
const HEAD_MARGIN = 10;
const HEAD_CANVAS = Object.freeze({ width: PERSON_FRAME.width + HEAD_MARGIN, height: PERSON_FRAME.height });
const CROWN_ROW = 9;
const NAPE = Object.freeze({ x: 4, row: 14 });

export const HairFall = Object.freeze({ HANGING: 'hanging', TRAILING: 'trailing' });

const eyesOf = (isBlinking) => (isBlinking ? head.SHUT_EYE : head.OPEN_EYE);

const VIEWS = Object.freeze({
  [Direction.DOWN]: ({ front }, eye) => ({
    face: [head.HEAD, ...front.face, eye, move(eye, EYES_GAP), ...front.hair],
    loose: [...front.behind, ...front.over],
  }),
  [Direction.RIGHT]: ({ side }, eye) => ({
    face: [head.HEAD_SIDE, ...side.face, move(eye, SIDE_EYE_SHIFT), ...side.hair],
    loose: [...side.behind, ...side.over],
  }),
  [Direction.UP]: ({ back }) => ({ face: [head.HEAD, head.NAPE, ...back.hair], loose: [...back.over] }),
});

const TRAILS = Object.freeze({
  [Direction.DOWN]: ({ x, y }) => ({ x, y: CROWN_ROW - (y - CHIN) }),
  [Direction.RIGHT]: ({ x, y }) => ({ x: NAPE.x - (y - CHIN), y: NAPE.row + Math.floor(x / 2) }),
  [Direction.UP]: (spot) => spot,
});

const letTrail = (grid, facing) => {
  const cells = Array(grid.cells.length).fill(null);
  grid.cells.forEach((cell, index) => {
    if (cell === null) return;
    const spot = { x: (index % grid.width) - HEAD_MARGIN, y: Math.floor(index / grid.width) };
    const { x, y } = spot.y < CHIN ? spot : TRAILS[facing](spot);
    const column = x + HEAD_MARGIN;
    if (column >= 0 && column < grid.width && y >= 0 && y < grid.height) cells[y * grid.width + column] = cell;
  });
  return { ...grid, cells };
};

const tintGlass = (grid, facing) => {
  const glass = GLASS[facing];
  if (glass === undefined) return grid;
  const isGlass = (index) => {
    const [x, y] = [(index % grid.width) - HEAD_MARGIN, Math.floor(index / grid.width)];
    return x >= glass.left && x <= glass.right && y >= glass.top && y <= glass.bottom;
  };
  return { ...grid, cells: grid.cells.map((cell, index) => (isGlass(index) && SKIN.includes(cell) ? GLASS_INK : cell)) };
};

const wearMask = (grid, facing) =>
  overlay(tintGlass(grid, facing), compose(HEAD_CANVAS, [move(MASKS[facing], HEAD_MARGIN)]));

const draw = (pieces) => compose(HEAD_CANVAS, pieces.map((piece) => move(piece, HEAD_MARGIN)));

export const drawHead = (person, facing, { hasMask }, { x, y }, { isBlinking = false, fall = HairFall.HANGING } = {}) => {
  const { face, loose } = VIEWS[facing](person, eyesOf(isBlinking));
  const settle = (grid) => (fall === HairFall.TRAILING ? letTrail(grid, facing) : grid);
  const isLooseOnTop = fall === HairFall.HANGING && facing !== Direction.DOWN;
  const [faceGrid, looseGrid] = [draw(face), draw(loose)].map(settle);
  const bare = outline(isLooseOnTop ? overlay(faceGrid, looseGrid) : overlay(looseGrid, faceGrid), INK);
  const grid = hasMask ? wearMask(bare, facing) : bare;
  return move(crop(grid, { x: 0, y: 0, columns: grid.width, rows: grid.height }), x - HEAD_MARGIN, y);
};
