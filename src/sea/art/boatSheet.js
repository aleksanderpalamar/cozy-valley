import { Direction } from '../../domain/direction.js';
import { createSketch, drawRows, grain } from '../../forest/art/sketch.js';
import { outline } from '../../people/pixelGrid.js';

export const BOAT_FRAME = Object.freeze({ width: 72, height: 56 });
export const BoatLayer = Object.freeze({ BACK: 'back', FRONT: 'front' });
export const STROKES = Object.freeze([0, 1, 2, 3]);
export const REST_STROKE = 1;
export const PULL_STROKE = 1;
export const BOAT_VIEWS = Object.freeze([Direction.RIGHT, Direction.DOWN, Direction.UP]);
export const boatFrameName = (facing, layer, stroke) => `${facing}-${layer}-${stroke}`;

const X = BOAT_FRAME.width / 2;
const WATER_LINE = 48;
const HALF_LENGTH = 25;
const OUTLINE_INK = 'K';
const PLANKS = Object.freeze(['I', 'I', 'H', 'H', 'm', 'B', 'B', 'C', 'C', 'C', 'C', 'C', 'C']);

const railAt = (share) => WATER_LINE - 11 - Math.round((share > 0 ? 7 : 4) * share ** 2);
const farRailAt = (share) => railAt(share) - Math.round(6 * Math.sqrt(1 - share ** 2));
const keelAt = (share) => WATER_LINE - Math.round(6 * share ** 4);

const eachAcross = (visit) => {
  for (let step = -HALF_LENGTH; step <= HALF_LENGTH; step += 1) visit(X + step, step / HALF_LENGTH);
};

const drawSideBack = (sketch) => {
  eachAcross((x, share) => {
    for (let y = farRailAt(share); y <= railAt(share); y += 1) sketch.dot(x, y, y === farRailAt(share) ? 'F' : y < farRailAt(share) + 3 ? 'C' : 'D');
  });
  drawRows(sketch, X - 14, WATER_LINE - 14, ['AABB', 'BBCC', 'CCCC']);
  drawRows(sketch, X + 9, WATER_LINE - 14, ['AABB', 'BBCC', 'CCCC']);
};

const drawOar = (sketch, from, to, blade) => {
  const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
  for (let step = 0; step <= steps; step += 1) {
    const share = step / steps;
    const x = Math.round(from[0] + (to[0] - from[0]) * share);
    const y = Math.round(from[1] + (to[1] - from[1]) * share);
    const isBlade = share > 1 - blade;
    drawRows(sketch, isBlade ? x - 1 : x, y, [isBlade ? 'EFG' : 'F', isBlade ? 'EFG' : 'G']);
  }
};

const SIDE_BLADES = Object.freeze([
  Object.freeze({ x: 15, y: 2 }),
  Object.freeze({ x: 3, y: 5 }),
  Object.freeze({ x: -14, y: 3 }),
  Object.freeze({ x: -5, y: -4 }),
]);
const END_BLADES = Object.freeze([
  Object.freeze({ x: 27, y: -11 }),
  Object.freeze({ x: 30, y: -17 }),
  Object.freeze({ x: 27, y: -24 }),
  Object.freeze({ x: 29, y: -25 }),
]);

const bladeAtEnd = (isBowUp, stroke) => {
  const { x, y } = END_BLADES[stroke];
  return { x, y: isBowUp && stroke !== 3 ? END_BLADES[2 - stroke].y : y };
};

const drawSideFront = (sketch, stroke) => {
  eachAcross((x, share) => {
    const top = railAt(share);
    for (let y = top; y <= keelAt(share); y += 1) {
      const ink = PLANKS[Math.min(PLANKS.length - 1, y - top)];
      sketch.dot(x, y, ink === 'B' && grain(x, y, 2) < 0.2 ? 'A' : ink);
    }
    if (Math.abs(share) < 0.9 && x % 5 < 3) sketch.dot(x, keelAt(share), 'x');
  });
  const { x, y } = SIDE_BLADES[stroke];
  drawOar(sketch, [X + 2, WATER_LINE - 14], [X + x, WATER_LINE + y], 0.36);
};

const TOP = 10;
const LONG = 36;
const widthAt = (share) => 13 * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, 0.12 + share * 0.86))));

const drawEndBack = (isBowUp) => (sketch) => {
  for (let down = 0; down <= LONG - 8; down += 1) {
    const share = down / LONG;
    const half = Math.round(widthAt(isBowUp ? share : share * 0.92 + 0.1));
    for (let across = -half; across <= half; across += 1) {
      const isRail = Math.abs(across) >= half - 1 || down < 2;
      sketch.dot(X + across, TOP + down, isRail ? 'F' : down % 9 === 8 ? 'B' : 'D');
    }
  }
};

const drawEndFront = (isBowUp) => (sketch, stroke) => {
  for (let across = -13; across <= 13; across += 1) {
    const share = across / 13;
    const rail = TOP + LONG - 9 - Math.round((isBowUp ? 3 : 5) * share ** 2);
    const keel = WATER_LINE - Math.round((isBowUp ? 5 : 8) * share ** 4);
    const isStem = !isBowUp && Math.abs(across) < 2;
    for (let y = rail; y <= keel; y += 1) sketch.dot(X + across, y, isStem ? 'F' : PLANKS[Math.min(PLANKS.length - 1, y - rail)]);
    if (Math.abs(across) < 11 && (across + 13) % 5 < 3) sketch.dot(X + across, keel, 'x');
  }
  const { x, y } = bladeAtEnd(isBowUp, stroke);
  [-1, 1].forEach((side) => drawOar(sketch, [X + side * 11, TOP + 19], [X + side * x, WATER_LINE + y], 0.34));
};

const mirrorBlade = ({ x, y }) => ({ x: -x, y });
const bothSides = (isBowUp) => STROKES.map((stroke) => {
  const blade = bladeAtEnd(isBowUp, stroke);
  return [blade, mirrorBlade(blade)];
});

export const BOAT_BLADES = Object.freeze({
  [Direction.RIGHT]: SIDE_BLADES.map((blade) => [blade]),
  [Direction.LEFT]: SIDE_BLADES.map((blade) => [mirrorBlade(blade)]),
  [Direction.DOWN]: bothSides(false),
  [Direction.UP]: bothSides(true),
});

const SHAPES = Object.freeze({
  [Direction.RIGHT]: Object.freeze({ [BoatLayer.BACK]: drawSideBack, [BoatLayer.FRONT]: drawSideFront }),
  [Direction.DOWN]: Object.freeze({ [BoatLayer.BACK]: drawEndBack(false), [BoatLayer.FRONT]: drawEndFront(false) }),
  [Direction.UP]: Object.freeze({ [BoatLayer.BACK]: drawEndBack(true), [BoatLayer.FRONT]: drawEndFront(true) }),
});

const DRAWINGS = Object.freeze(
  BOAT_VIEWS.flatMap((facing) =>
    STROKES.flatMap((stroke) =>
      Object.values(BoatLayer).map((layer) => Object.freeze({ name: boatFrameName(facing, layer, stroke), draw: SHAPES[facing][layer], stroke })),
    ),
  ),
);

export const BOAT_SHEET = Object.freeze({ frame: BOAT_FRAME, columns: 4, count: DRAWINGS.length });

export const drawBoats = () =>
  DRAWINGS.map(({ name, draw, stroke }) => {
    const sketch = createSketch(BOAT_FRAME);
    draw(sketch, stroke);
    const { width, height, cells } = sketch;
    return { name, grid: outline({ width, height, cells }, OUTLINE_INK) };
  });
