import { describeArea } from '../placeArea.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { TILE_SIZE } from '../terrain.js';
import { BookCategory } from './libraryIds.js';

export const PlaceKind = Object.freeze({ SHELF: 'shelf', INDEX: 'index', TABLE: 'table' });

const { FISHING, BUILDING, FARMING, NATURE, RESOURCES, MATH, PHILOSOPHY, HISTORY, FOLKLORE, ORAL_TRADITION, VALLEY_TALES, SEA } =
  BookCategory;
const FRONT_ROW = 1.5;
const SHELF_WIDTH = 2;
const TABLE = Object.freeze({ width: 2, height: 1 });

const shelf = (label, column, row, ...categories) => {
  const place = { placeId: `shelf-${column}`, placeKind: PlaceKind.SHELF, prop: Prop.BOOKSHELF };
  return Object.freeze({
    ...place,
    label,
    categories: Object.freeze(categories),
    column,
    row,
    x: (column + SHELF_WIDTH / 2) * TILE_SIZE,
    y: (row + FRONT_ROW) * TILE_SIZE,
  });
};

const table = (placeKind, label, column, row) => {
  const area = describeArea({ column, row }, TABLE);
  return Object.freeze({
    placeId: placeKind,
    placeKind,
    prop: Prop.TABLE,
    label,
    categories: null,
    column,
    row,
    x: (column + TABLE.width / 2) * TILE_SIZE,
    y: area.bottom,
    area,
  });
};

export const READING_PLACES = Object.freeze([
  shelf('Estante de pesca e mar', 10, 11, FISHING, SEA),
  shelf('Estante de construção', 12, 11, BUILDING),
  shelf('Estante de agricultura', 17, 11, FARMING),
  shelf('Estante de recursos', 19, 11, RESOURCES),
  shelf('Estante da natureza', 22, 11, NATURE),
  shelf('Estante de matemática', 24, 11, MATH),
  shelf('Estante de histórias e ideias', 10, 16, FOLKLORE, ORAL_TRADITION, VALLEY_TALES, HISTORY, PHILOSOPHY),
  table(PlaceKind.INDEX, 'Fichário do acervo', 13, 14),
  table(PlaceKind.TABLE, 'Mesa de leitura', 21, 14),
]);

export const findReadingPlaces = (regionId) =>
  regionId === RegionId.LIBRARY ? READING_PLACES : [];
