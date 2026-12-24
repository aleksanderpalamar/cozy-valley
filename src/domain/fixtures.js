import { Prop } from './props.js';
import { TILE_SIZE } from './terrain.js';

export const FixtureId = Object.freeze({
  CHEST: 'chest',
  WORKBENCH: 'workbench',
  TROUGH: 'trough',
  NEST: 'nest',
});

const fixture = (fixtureId, width, label) => Object.freeze({ fixtureId, width, label });

const FIXTURES = Object.freeze({
  [Prop.STORAGE_CHEST]: fixture(FixtureId.CHEST, 2, 'Abrir o baú'),
  [Prop.WORKBENCH]: fixture(FixtureId.WORKBENCH, 3, 'Usar a bancada'),
  [Prop.TROUGH]: fixture(FixtureId.TROUGH, 3, 'Encher o comedouro'),
  [Prop.NEST]: fixture(FixtureId.NEST, 2, 'Recolher o ovo'),
});

export const findFixtures = (map) =>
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
