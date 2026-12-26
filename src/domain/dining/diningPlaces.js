import { describeArea } from '../placeArea.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { TILE_SIZE } from '../terrain.js';

const COUNTER = Object.freeze({ width: 3, height: 1 });
const BOARD = Object.freeze({ column: 15, row: 9 });
const FRONT_ROW = 1.5;

const counter = (column, row) => {
  const area = describeArea({ column, row }, COUNTER);
  return Object.freeze({
    prop: Prop.COUNTER,
    label: 'Balcão da cantina',
    column,
    row,
    x: (column + COUNTER.width / 2) * TILE_SIZE,
    y: area.bottom,
    area,
  });
};

const board = ({ column, row }) =>
  Object.freeze({
    prop: Prop.MENU_BOARD,
    label: 'Cardápio na parede',
    column,
    row,
    x: (column + 0.5) * TILE_SIZE,
    y: (row + FRONT_ROW) * TILE_SIZE,
  });

export const DINING_PLACES = Object.freeze([counter(9, 12), counter(12, 12), board(BOARD)]);

export const findDiningPlaces = (regionId) =>
  regionId === RegionId.CANTINA ? DINING_PLACES : [];
