import { ExitId } from './exits.js';
import { Prop } from './props.js';
import { Terrain } from './terrain.js';

export const SPAWN_SYMBOL = '@';
export const EXIT_SYMBOLS = new Map([
  ['<', ExitId.WEST],
  ['>', ExitId.EAST],
  ['^', ExitId.NORTH],
  ['!', ExitId.SOUTH],
]);

export const open = (terrain, prop = null) => Object.freeze({ terrain, prop, solid: false });
export const blocked = (terrain, prop = null) => Object.freeze({ terrain, prop, solid: true });

export const LEGEND = new Map([
  ['.', open(Terrain.GRASS)],
  [SPAWN_SYMBOL, open(Terrain.GRASS)],
  [';', open(Terrain.MEADOW)],
  ['p', open(Terrain.PATH)],
  ['s', open(Terrain.SOIL)],
  [',', open(Terrain.GRASS, Prop.FLOWERS)],
  [':', open(Terrain.MEADOW, Prop.TALL_GRASS)],
  ['~', blocked(Terrain.WATER)],
  ['l', blocked(Terrain.WATER, Prop.LILY)],
  ['T', blocked(Terrain.GRASS, Prop.TREE)],
  ['Y', blocked(Terrain.MEADOW, Prop.FOREST)],
  ['F', blocked(Terrain.GRASS, Prop.FENCE)],
  ['o', blocked(Terrain.GRASS, Prop.ROCK)],
  ['u', blocked(Terrain.GRASS, Prop.BUSH)],
  ['b', blocked(Terrain.GRASS, Prop.BARREL)],
  ['k', blocked(Terrain.SOIL, Prop.SCARECROW)],
  ['m', blocked(Terrain.GRASS, Prop.MAILBOX)],
  ['e', blocked(Terrain.GRASS, Prop.STUMP)],
  ['H', blocked(Terrain.GRASS, Prop.HOUSE)],
  ['X', blocked(Terrain.GRASS)],
  ['c', open(Terrain.COBBLE)],
  ['x', blocked(Terrain.COBBLE)],
  ['O', blocked(Terrain.COBBLE, Prop.FOUNTAIN)],
  ['L', blocked(Terrain.COBBLE, Prop.LAMP)],
  ['B', blocked(Terrain.COBBLE, Prop.BENCH)],
  ['M', blocked(Terrain.COBBLE, Prop.STALL)],
  ['Q', blocked(Terrain.GRASS, Prop.NOTICE_BOARD)],
  ['P', blocked(Terrain.GRASS, Prop.SIGN)],
  ['S', blocked(Terrain.GRASS, Prop.SHOP)],
  ['R', blocked(Terrain.GRASS, Prop.ROSE_COTTAGE)],
  ['G', blocked(Terrain.GRASS, Prop.TEAL_COTTAGE)],
  ['N', blocked(Terrain.GRASS, Prop.SLATE_COTTAGE)],
  ['V', blocked(Terrain.GRASS, Prop.LILAC_COTTAGE)],
  ['W', blocked(Terrain.GRASS, Prop.WELL)],
  ['q', open(Terrain.GRASS, Prop.MUSHROOM)],
  ['w', open(Terrain.WATER)],
  ['D', blocked(Terrain.GRASS, Prop.BRIDGE)],
  ['<', open(Terrain.PATH)],
  ['>', open(Terrain.PATH)],
  ['^', open(Terrain.PATH)],
  ['!', open(Terrain.PATH)],
  ['Z', blocked(Terrain.GRASS, Prop.MARKER)],
  ['t', open(Terrain.GRASS, Prop.TWIG)],
  ['r', open(Terrain.GRASS, Prop.PEBBLES)],
  ['f', open(Terrain.GRASS, Prop.FIBER_GRASS)],
]);
