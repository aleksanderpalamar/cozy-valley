import { FestiveProp } from '../festiveProps.js';

export const Stage = Object.freeze({ EARLY: 'early', FULL: 'full' });

const SWAG_SPAN = 3;

const piece = (type, column, row, details = {}) =>
  Object.freeze({
    type,
    column,
    row,
    width: 1,
    isSolid: true,
    stage: Stage.FULL,
    station: null,
    after: null,
    ...details,
  });

export const thing = (type, column, row, details) => piece(type, column, row, details);

export const flat = (type, column, row, details) =>
  piece(type, column, row, { isSolid: false, ...details });

export const scatter = (type, ...places) =>
  places.map(([column, row]) => flat(type, column, row));

export const wallSwag = (type, column, row) => flat(type, column, row, { stage: Stage.EARLY });

export const swag = (type, column, row) => [
  flat(FestiveProp.POLE, column, row, { stage: Stage.EARLY }),
  wallSwag(type, column + 1, row),
  flat(FestiveProp.POLE, column + SWAG_SPAN, row, { stage: Stage.EARLY }),
];

export const listCoveredTiles = ({ column, row, width }) =>
  Array.from({ length: width }, (_, step) => ({ column: column + step, row }));
