import { livingMapOf } from '../home/homeMap.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { Terrain } from '../terrain.js';

export const SourceKind = Object.freeze({
  RIVER: 'river',
  LAKE: 'lake',
  SEA: 'sea',
  FOUNTAIN: 'fountain',
  FIRE: 'fire',
  TREE: 'tree',
  CRYSTAL: 'crystal',
});

const NEIGHBORS = Object.freeze([
  Object.freeze([0, 1]),
  Object.freeze([1, 0]),
  Object.freeze([0, -1]),
  Object.freeze([-1, 0]),
]);

const PROP_SOURCES = Object.freeze({
  [Prop.FOUNTAIN]: Object.freeze({ kind: SourceKind.FOUNTAIN, center: 1 }),
  [Prop.SPRING]: Object.freeze({ kind: SourceKind.FOUNTAIN, center: 1 }),
  [Prop.FIREPLACE]: Object.freeze({ kind: SourceKind.FIRE, center: 1 }),
  [Prop.STOVE]: Object.freeze({ kind: SourceKind.FIRE, center: 0.5 }),
  [Prop.CAMPFIRE]: Object.freeze({ kind: SourceKind.FIRE, center: 0 }),
  [Prop.TREE]: Object.freeze({ kind: SourceKind.TREE, center: 0 }),
  [Prop.FOREST]: Object.freeze({ kind: SourceKind.TREE, center: 0 }),
  [Prop.ARAUCARIA]: Object.freeze({ kind: SourceKind.TREE, center: 0 }),
  [Prop.CANOPY_TREE]: Object.freeze({ kind: SourceKind.TREE, center: 0 }),
  [Prop.IMBUIA]: Object.freeze({ kind: SourceKind.TREE, center: 0 }),
  [Prop.GREAT_IMBUIA]: Object.freeze({ kind: SourceKind.TREE, center: 1 }),
  [Prop.CRYSTAL]: Object.freeze({ kind: SourceKind.CRYSTAL, center: 0 }),
  [Prop.GIANT_CRYSTAL]: Object.freeze({ kind: SourceKind.CRYSTAL, center: 0 }),
  [Prop.GEODE]: Object.freeze({ kind: SourceKind.CRYSTAL, center: 0 }),
  [Prop.DEW_CRYSTAL]: Object.freeze({ kind: SourceKind.CRYSTAL, center: 0 }),
});

const RUNNING_WATERS = Object.freeze([RegionId.ROAD, RegionId.FOREST]);

const waterKindOf = (regionId, terrain) => {
  switch (terrain) {
    case Terrain.SEA:
      return SourceKind.SEA;
    case Terrain.CAVE_WATER:
      return SourceKind.LAKE;
    case Terrain.WATER:
      return RUNNING_WATERS.includes(regionId) ? SourceKind.RIVER : SourceKind.LAKE;
    default:
      return null;
  }
};

const isShore = ({ terrain }, column, row) =>
  NEIGHBORS.some(([x, y]) => {
    const beside = terrain[row + y]?.[column + x];
    return beside !== undefined && beside !== terrain[row][column];
  });

const listWaters = (regionId, map) =>
  map.terrain.flatMap((cells, row) =>
    cells.flatMap((terrain, column) => {
      const kind = waterKindOf(regionId, terrain);
      return kind !== null && isShore(map, column, row) ? [{ kind, column, row }] : [];
    }),
  );

const listProps = ({ props }) =>
  props
    .filter(({ type }) => type in PROP_SOURCES)
    .map(({ type, column, row }) => {
      const { kind, center } = PROP_SOURCES[type];
      return { kind, column: column + center, row };
    });

const findSources = (regionId, map) => {
  const sources = [...listWaters(regionId, map), ...listProps(map)];
  return Object.fromEntries(
    Object.values(SourceKind).map((wanted) => [
      wanted,
      sources.filter(({ kind }) => kind === wanted),
    ]),
  );
};

const NO_SOURCES = Object.freeze([]);
const known = new WeakMap();

export const sourcesIn = (state, regionId, kind) => {
  const map = livingMapOf(state, regionId);
  if (map === null) return NO_SOURCES;
  if (!known.has(map)) known.set(map, findSources(regionId, map));
  return known.get(map)[kind];
};
