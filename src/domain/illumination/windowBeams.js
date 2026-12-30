import { Prop } from '../props.js';
import { TILE_SIZE } from '../terrain.js';
import { castRay } from './rays.js';

const PANE_WIDTH = 14;
const BEAM_LENGTH = 58;
const LEAN = 0.55;
const GAP = 4;

export const findWindows = ({ props, terrain }) =>
  props
    .filter(({ type }) => type === Prop.WINDOW)
    .map(({ column, row }) => {
      let foot = row;
      while (terrain[foot + 1]?.[column] === terrain[row][column]) foot += 1;
      return { x: (column + 0.5) * TILE_SIZE, y: (foot + 1) * TILE_SIZE + GAP };
    });

export const traceBeam = (pane, lean, boxes, rays) => {
  const { width = PANE_WIDTH, length = BEAM_LENGTH } = pane;
  const slope = Math.hypot(lean * LEAN, 1);
  const direction = { x: (lean * LEAN) / slope, y: 1 / slope };
  return Array.from({ length: rays }, (_, index) => {
    const x = pane.x - width / 2 + (width * index) / (rays - 1);
    const distance = castRay({ x, y: pane.y }, direction, length, boxes);
    return {
      from: { x, y: pane.y },
      to: { x: x + direction.x * distance, y: pane.y + direction.y * distance },
      share: distance / length,
    };
  });
};
