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
const SHORES = Object.freeze({
  [Habitat.LAKE]: WaterSourceId.LAKE,
  [Habitat.RIVER]: WaterSourceId.RIVER,
  [Habitat.GROTTO]: WaterSourceId.GROTTO,
});

export const findWells = (map) =>
  map.props
    .filter(({ type }) => type === Prop.WELL)
    .map((prop) => {
      const area = describeArea(prop, WELL_SIZE);
      return {
        sourceId: WaterSourceId.WELL,
        label: WATER_SOURCES[WaterSourceId.WELL].label,
        x: (area.left + area.right) / 2,
        y: area.bottom + TILE_SIZE / 2,
        area,
      };
    });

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

export const isSaltWater = (regionId, map, tile) =>
  findHabitat(regionId, map, tile) === Habitat.SEA;
