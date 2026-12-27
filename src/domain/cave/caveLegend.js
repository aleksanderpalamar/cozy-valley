import { CAVE_LEGEND } from '../biomeLegends.js';
import { blocked, open } from '../mapLegend.js';
import { Prop } from '../props.js';
import { Terrain } from '../terrain.js';

const { CAVE_FLOOR } = Terrain;

export const DEEP_CAVE_LEGEND = new Map([
  ...CAVE_LEGEND,
  ['!', open(CAVE_FLOOR, Prop.STAIRS_UP)],
  ['i', blocked(CAVE_FLOOR, Prop.IRON_VEIN)],
  ['q', blocked(CAVE_FLOOR, Prop.QUARTZ_VEIN)],
  ['p', blocked(CAVE_FLOOR, Prop.ROSE_QUARTZ_VEIN)],
  ['m', blocked(CAVE_FLOOR, Prop.AMETHYST_VEIN)],
  ['v', blocked(CAVE_FLOOR, Prop.SILVER_VEIN)],
  ['t', blocked(CAVE_FLOOR, Prop.TOURMALINE_VEIN)],
  ['u', blocked(CAVE_FLOOR, Prop.GOLD_VEIN)],
  ['z', blocked(CAVE_FLOOR, Prop.TOPAZ_VEIN)],
  ['D', blocked(CAVE_FLOOR, Prop.RUBBLE)],
  ['B', blocked(CAVE_FLOOR, Prop.MINE_BEAM)],
  ['W', blocked(CAVE_FLOOR, Prop.ORE_CART)],
  ['K', blocked(CAVE_FLOOR, Prop.GIANT_CRYSTAL)],
  ['G', blocked(CAVE_FLOOR, Prop.GEODE)],
  ['F', blocked(CAVE_FLOOR, Prop.FLOWSTONE)],
  ['P', blocked(CAVE_FLOOR, Prop.STONE_PILLAR)],
  ['I', blocked(CAVE_FLOOR, Prop.CARVED_SLAB)],
]);
