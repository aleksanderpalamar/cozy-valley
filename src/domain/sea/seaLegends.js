import { SPAWN_SYMBOL, blocked, open } from '../mapLegend.js';
import { BEACH_LEGEND } from '../biomeLegends.js';
import { Prop } from '../props.js';
import { Terrain } from '../terrain.js';

const { ROCK, SAND, SEA } = Terrain;

const ashore = [...BEACH_LEGEND].map(([symbol, { terrain, prop }]) => [symbol, blocked(terrain, prop)]);

export const SURFACE_LEGEND = new Map([
  ...ashore,
  ['=', open(SEA)],
  [SPAWN_SYMBOL, open(SEA)],
  ['-', blocked(SEA)],
  ['*', blocked(SEA, Prop.SEA_STACK)],
  ['%', blocked(SEA, Prop.BUOY)],
]);

export const SEABED_LEGEND = new Map([
  ['#', blocked(ROCK)],
  ['_', open(SAND)],
  [SPAWN_SYMBOL, open(SAND)],
  ['<', open(SAND)],
  ['>', open(SAND)],
  ['^', open(SAND)],
  ['!', open(SAND)],
  ['x', blocked(SAND)],
  ['g', open(SAND, Prop.SEAGRASS)],
  ['k', open(SAND, Prop.KELP)],
  ['l', open(SAND, Prop.GLOW_WEED)],
  ['o', open(SAND, Prop.SEA_PEBBLES)],
  ['h', open(SAND, Prop.SEA_SHELL)],
  ['b', blocked(SAND, Prop.BRAIN_CORAL)],
  ['c', blocked(SAND, Prop.BRANCH_CORAL)],
  ['f', blocked(SAND, Prop.SEA_FAN)],
  ['p', blocked(SAND, Prop.SEA_SPONGE)],
  ['a', blocked(SAND, Prop.ANEMONE)],
  ['u', blocked(SAND, Prop.SEA_PEN)],
  ['r', blocked(SAND, Prop.SEA_ROCK)],
  ['O', blocked(SAND, Prop.PIER_POST)],
  ['A', blocked(SAND, Prop.OLD_ANCHOR)],
  ['W', blocked(SAND, Prop.SUNKEN_BOAT)],
  ['B', blocked(SAND, Prop.BALLAST_STONES)],
  ['L', blocked(SAND, Prop.CLAY_LAMPS)],
  ['J', blocked(SAND, Prop.CLAY_JAR)],
  ['M', blocked(SAND, Prop.SEA_MARK)],
  ['S', blocked(SAND, Prop.SUNKEN_SLAB)],
  ['R', blocked(SAND, Prop.ROPE_COIL)],
  ['T', blocked(SAND, Prop.FISH_TRAP)],
]);
