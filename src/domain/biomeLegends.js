import { LEGEND, SPAWN_SYMBOL, blocked, open } from './mapLegend.js';
import { Prop } from './props.js';
import { Terrain } from './terrain.js';

const { CAVE_FLOOR, CAVE_WATER, CLIFF, FLAGSTONE, GRASS, ROCK, SAND, SEA } = Terrain;

export const RUINS_LEGEND = new Map([
  ...LEGEND,
  ['_', open(FLAGSTONE)],
  ['=', blocked(FLAGSTONE)],
  ['x', blocked(CLIFF)],
  ['C', blocked(CLIFF)],
  ['9', blocked(CLIFF, Prop.CAVE_MOUTH)],
  ['^', open(FLAGSTONE)],
  ['1', blocked(FLAGSTONE, Prop.COLUMN)],
  ['2', blocked(FLAGSTONE, Prop.EMPTY_BASE)],
  ['3', blocked(FLAGSTONE, Prop.OBELISK)],
  ['4', blocked(FLAGSTONE, Prop.BELL_TOWER)],
  ['5', blocked(FLAGSTONE, Prop.MURAL)],
  ['6', blocked(GRASS, Prop.STATUE)],
  ['7', blocked(FLAGSTONE, Prop.BRAZIER)],
  ['8', blocked(FLAGSTONE, Prop.ARCH)],
  ['Q', blocked(GRASS, Prop.RUIN_WALL)],
  ['A', blocked(GRASS, Prop.TENT)],
  ['a', blocked(GRASS, Prop.CAMPFIRE)],
]);

export const BEACH_LEGEND = new Map([
  ...LEGEND,
  ['_', open(SAND)],
  ['=', blocked(SEA)],
  ['x', blocked(SAND)],
  ['C', blocked(CLIFF)],
  ['9', blocked(CLIFF, Prop.CAVE_MOUTH)],
  ['^', open(SAND)],
  ['1', blocked(SAND, Prop.PALM)],
  ['2', blocked(SAND, Prop.LIGHTHOUSE)],
  ['3', blocked(SAND, Prop.BOAT)],
  ['4', blocked(SAND, Prop.NET_RACK)],
  ['5', blocked(SAND, Prop.BOTTLE)],
  ['6', blocked(SAND, Prop.SPYGLASS)],
  ['7', blocked(SAND, Prop.DRIFTWOOD)],
  ['0', blocked(SAND, Prop.PARASOL)],
  ['8', open(SAND, Prop.BEACH_GRASS)],
  ['h', open(SAND, Prop.SHELL)],
  ['j', open(SAND, Prop.SEA_LAVENDER)],
  ['i', open(SAND, Prop.STARFISH)],
  ['a', blocked(SAND, Prop.CAMPFIRE)],
  ['E', open(SEA, Prop.PLANKS)],
]);

export const CAVE_LEGEND = new Map([
  ['#', blocked(ROCK)],
  ['C', blocked(CLIFF)],
  ['N', blocked(CLIFF, Prop.NAME_WALL)],
  ['.', open(CAVE_FLOOR)],
  [SPAWN_SYMBOL, open(CAVE_FLOOR)],
  ['!', open(CAVE_FLOOR)],
  ['>', open(CAVE_FLOOR)],
  ['X', blocked(CAVE_FLOOR)],
  ['~', blocked(CAVE_WATER)],
  ['s', blocked(CAVE_FLOOR, Prop.STALAGMITE)],
  ['k', blocked(CAVE_FLOOR, Prop.CRYSTAL)],
  ['l', blocked(CAVE_FLOOR, Prop.CAVE_LAMP)],
  ['S', blocked(CAVE_FLOOR, Prop.SPRING)],
  ['x', blocked(CAVE_FLOOR, Prop.CHEST)],
  ['A', blocked(CAVE_FLOOR, Prop.TENT)],
  ['a', blocked(CAVE_FLOOR, Prop.CAMPFIRE)],
  ['b', blocked(CAVE_FLOOR, Prop.BARREL)],
  ['g', open(CAVE_FLOOR, Prop.GLOW_CAP)],
  ['d', open(CAVE_FLOOR, Prop.DEW_CRYSTAL)],
]);
