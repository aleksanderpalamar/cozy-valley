import { Prop } from './props.js';
import { RegionId } from './regionIds.js';
import { TILE_SIZE } from './terrain.js';

export const FixtureId = Object.freeze({
  CHEST: 'chest',
  WORKBENCH: 'workbench',
  TROUGH: 'trough',
  NEST: 'nest',
  BED: 'bed',
});

const fixture = (fixtureId, width, label) => Object.freeze({ fixtureId, width, label });

const BED = fixture(FixtureId.BED, 2, 'Dormir');
const BED_HEIGHT = 3;

const FIXTURES = Object.freeze({
  [Prop.STORAGE_CHEST]: fixture(FixtureId.CHEST, 2, 'Abrir o baú'),
  [Prop.WORKBENCH]: fixture(FixtureId.WORKBENCH, 3, 'Usar a bancada'),
  [Prop.TROUGH]: fixture(FixtureId.TROUGH, 3, 'Encher o comedouro'),
  [Prop.NEST]: fixture(FixtureId.NEST, 2, 'Recolher o ovo'),
});

const findBeds = (map) =>
  map.props
    .filter(({ type }) => type === Prop.BED)
    .map(({ column, row }) => {
      const { width, label, fixtureId } = BED;
      const left = column * TILE_SIZE;
      const bottom = (row + 1) * TILE_SIZE;
      return {
        fixtureId,
        label,
        column,
        row,
        x: left,
        y: bottom,
        area: {
          left,
          right: left + width * TILE_SIZE,
          top: bottom - BED_HEIGHT * TILE_SIZE,
          bottom,
        },
      };
    });

const findFurniture = (map) =>
  map.props
    .filter(({ type }) => type in FIXTURES)
    .map(({ type, column, row }) => {
      const { fixtureId, width, label } = FIXTURES[type];
      return {
        fixtureId,
        label,
        column,
        row,
        x: (column + width / 2) * TILE_SIZE,
        y: (row + 1.5) * TILE_SIZE,
      };
    });

export const findFixtures = (map, regionId) => [
  ...findFurniture(map),
  ...(regionId === RegionId.HOME ? findBeds(map) : []),
];
