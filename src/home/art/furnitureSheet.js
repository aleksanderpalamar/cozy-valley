import { OUTLINE_INK } from '../../library/art/inks.js';
import { compose, outline } from '../../people/pixelGrid.js';
import { BED_SHAPES } from './bedShapes.js';
import { FURNITURE_FRAME } from './furnitureFrame.js';
import { ROOM_SHAPES } from './roomShapes.js';
import { SEAT_SHAPES } from './seatShapes.js';
import { STORAGE_SHAPES } from './storageShapes.js';
import { TRIM_SHAPES } from './trimShapes.js';

const SHAPES = Object.freeze({ ...SEAT_SHAPES, ...ROOM_SHAPES, ...TRIM_SHAPES, ...BED_SHAPES, ...STORAGE_SHAPES });
const COLUMNS = 6;

const DRAWINGS = Object.freeze(
  Object.entries(SHAPES).flatMap(([kind, turns]) =>
    Object.keys(turns).map((facing) => Object.freeze({ kind, facing })),
  ),
);

export const FURNITURE_SHEET = Object.freeze({
  frame: FURNITURE_FRAME,
  columns: COLUMNS,
  count: Math.ceil(DRAWINGS.length / COLUMNS) * COLUMNS,
});

export const isPainted = ({ kind, facing }) => SHAPES[kind]?.[facing] !== undefined;

export const furnitureFrameOf = ({ kind, facing }) => `${kind}-${facing}`;

export const drawPiece = ({ kind, facing }) =>
  outline(compose(FURNITURE_FRAME, SHAPES[kind][facing]), OUTLINE_INK);

export const drawFurniture = () =>
  DRAWINGS.map((piece) => ({ name: furnitureFrameOf(piece), grid: drawPiece(piece) }));
