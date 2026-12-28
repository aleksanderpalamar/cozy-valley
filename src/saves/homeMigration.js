const WEST_WING_COLUMNS = 5;

const piece = (furnitureId, kind, column, row) => ({ furnitureId, kind, column, row, facing: 'down', storage: [] });

const listFirstFurniture = () => [
  piece('heirloom-bookshelf', 'bookshelf', 16, 11),
  piece('heirloom-stove', 'stove', 18, 11),
  piece('heirloom-dresser', 'dresser', 25, 11),
  piece('heirloom-plant', 'house-plant', 29, 11),
  piece('home', 'chest', 16, 14),
  piece('heirloom-rug', 'rug', 20, 14),
  piece('heirloom-bed', 'bed', 28, 14),
  piece('heirloom-chair', 'chair', 17, 16),
  piece('heirloom-table', 'table', 18, 16),
  piece('heirloom-other-chair', 'chair', 20, 16),
  piece('heirloom-lamp', 'floor-lamp', 29, 17),
];

const shiftInside = (location) =>
  location?.regionId === 'home'
    ? { ...location, column: location.column + WEST_WING_COLUMNS }
    : location;

export const addHome = (data) => ({
  ...data,
  location: shiftInside(data.location),
  home: { level: 0, lastId: 0, furniture: listFirstFurniture() },
});
