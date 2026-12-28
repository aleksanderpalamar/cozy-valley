import { FixtureId } from './fixtureIds.js';
import { findSeatsAndShelves } from './home/homeFixtures.js';
import { ItemId } from './items.js';
import { describeArea } from './placeArea.js';
import { Prop } from './props.js';
import { RegionId } from './regionIds.js';
import { selectedItemOf } from './selection.js';
import { StructureKind } from './structures.js';
import { TILE_SIZE } from './terrain.js';

export { FixtureId };

const fixture = (fixtureId, width, label) => Object.freeze({ fixtureId, width, label });

const BED = Object.freeze({ ...fixture(FixtureId.BED, 2, 'Dormir'), height: 3 });
const STOVE = Object.freeze({ ...fixture(FixtureId.STOVE, 2, 'Cozinhar'), height: 1 });
const CHEST = Object.freeze({ ...fixture(FixtureId.CHEST, 1, 'Abrir o baú'), height: 1 });
const CHEST_REGIONS = Object.freeze([RegionId.HOME, RegionId.SHED]);

const FIXTURES = Object.freeze({
  [Prop.WORKBENCH]: fixture(FixtureId.WORKBENCH, 3, 'Usar a bancada'),
  [Prop.TROUGH]: fixture(FixtureId.TROUGH, 3, 'Encher o comedouro'),
  [Prop.NEST]: fixture(FixtureId.NEST, 2, 'Recolher o ovo'),
});

const describeWide = ({ column, row, size = null, furnitureId = null }, { fixtureId, width, height, label }) => {
  const area = describeArea({ column, row }, {
    width: size?.width ?? width,
    height: size?.depth ?? height,
  });
  const place = { fixtureId, label, column, row, x: area.left, y: area.bottom, area };
  return furnitureId === null ? place : { ...place, furnitureId };
};

const findWide = (map, wanted, details) =>
  map.props.filter(({ type }) => type === wanted).map((prop) => describeWide(prop, details));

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
  ...(CHEST_REGIONS.includes(regionId) ? findWide(map, Prop.CHEST, CHEST) : []),
  ...(regionId === RegionId.HOME
    ? [
        ...findWide(map, Prop.BED, BED),
        ...findWide(map, Prop.STOVE, STOVE),
        ...findSeatsAndShelves(map),
      ]
    : []),
];

const isEmpty = ({ storage }) => storage.every((slot) => slot === null);

export const findPlacedChests = (state) => {
  const isDismantling = selectedItemOf(state) === ItemId.AXE;
  return state.homestead.buildings
    .filter(({ kind }) => kind === StructureKind.CHEST)
    .filter((chest) => !isDismantling || !isEmpty(chest))
    .map((chest) => ({ ...describeWide(chest, CHEST), buildingId: chest.buildingId }));
};
