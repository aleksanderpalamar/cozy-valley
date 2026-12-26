import { Habitat, findHabitat } from './fish.js';
import { describeArea } from './placeArea.js';
import { Prop } from './props.js';
import { TILE_SIZE } from './terrain.js';

export const WaterSourceId = Object.freeze({
  WELL: 'well',
  LAKE: 'lake',
  RIVER: 'river',
  GROTTO: 'grotto',
});

const source = (label, place, hydration) =>
  Object.freeze({ label, place, drink: Object.freeze({ hydration }) });

export const WATER_SOURCES = Object.freeze({
  [WaterSourceId.WELL]: source('Poço da vila', 'Água fresquinha', 35),
  [WaterSourceId.LAKE]: source('Beira do lago', 'Água doce', 30),
  [WaterSourceId.RIVER]: source('Margem do rio', 'Água corrente', 30),
  [WaterSourceId.GROTTO]: source('Nascente da gruta', 'Água de orvalho', 30),
});

const WELL_SIZE = Object.freeze({ width: 2, height: 2 });
const BARREL_SIZE = Object.freeze({ width: 1, height: 1 });
const BARREL = Object.freeze({ sourceId: 'barrel', label: 'Barril de água' });
const SHORES = Object.freeze({
  [Habitat.LAKE]: WaterSourceId.LAKE,
  [Habitat.RIVER]: WaterSourceId.RIVER,
  [Habitat.GROTTO]: WaterSourceId.GROTTO,
});

const findProps = (map, type, details, size) =>
  map.props
    .filter((prop) => prop.type === type)
    .map((prop) => {
      const area = describeArea(prop, size);
      return {
        ...details,
        x: (area.left + area.right) / 2,
        y: area.bottom + TILE_SIZE / 2,
        area,
      };
    });

const WELL = Object.freeze({
  sourceId: WaterSourceId.WELL,
  label: WATER_SOURCES[WaterSourceId.WELL].label,
});

export const findWells = (map) => findProps(map, Prop.WELL, WELL, WELL_SIZE);

export const findBarrels = (map) =>
  findProps(map, Prop.BARREL, BARREL, BARREL_SIZE).map((barrel) => ({
    ...barrel,
    y: (barrel.area.top + barrel.area.bottom) / 2,
  }));

export const findShore = (regionId, map, { column, row }) => {
  const sourceId = SHORES[findHabitat(regionId, map, { column, row })] ?? null;
  if (sourceId === null) return null;
  return {
    sourceId,
    label: WATER_SOURCES[sourceId].label,
    x: (column + 0.5) * TILE_SIZE,
    y: (row + 0.5) * TILE_SIZE,
  };
};

const covers = ({ column, row }) => {
  const x = (column + 0.5) * TILE_SIZE;
  const y = (row + 0.5) * TILE_SIZE;
  return ({ area }) => x > area.left && x < area.right && y > area.top && y < area.bottom;
};

export const findWaterAt = (regionId, map, tile) =>
  [...findWells(map), ...findBarrels(map)].find(covers(tile)) ?? findShore(regionId, map, tile);

export const isSaltWater = (regionId, map, tile) =>
  findHabitat(regionId, map, tile) === Habitat.SEA;
