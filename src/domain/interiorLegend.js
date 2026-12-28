import { SPAWN_SYMBOL } from './mapLegend.js';
import { Prop } from './props.js';
import { Terrain } from './terrain.js';

export const VOID_SYMBOL = '#';

const open = (prop = null) => Object.freeze({ terrain: Terrain.FLOOR, prop, solid: false });
export const furniture = (prop = null) => Object.freeze({ terrain: Terrain.FLOOR, prop, solid: true });
export const wall = (terrain, prop = null) => Object.freeze({ terrain, prop, solid: true });

export const INTERIOR_LEGEND = new Map([
  [VOID_SYMBOL, wall(Terrain.VOID)],
  ['A', wall(Terrain.WALL_TOP)],
  ['a', wall(Terrain.WALL_BASE)],
  ['w', wall(Terrain.WALL_BASE, Prop.WINDOW)],
  ['p', wall(Terrain.WALL_BASE, Prop.PORTRAIT)],
  ['v', wall(Terrain.WALL_BASE, Prop.WALL_MAP)],
  ['n', wall(Terrain.WALL_BASE, Prop.MENU_BOARD)],
  ['h', wall(Terrain.WALL_BASE, Prop.HANGING_HERBS)],
  ['.', open()],
  [SPAWN_SYMBOL, open()],
  ['r', open(Prop.RUG)],
  ['D', open(Prop.DOOR_MAT)],
  ['X', furniture()],
  ['b', furniture(Prop.BED)],
  ['t', furniture(Prop.TABLE)],
  ['c', furniture(Prop.CHAIR)],
  ['s', furniture(Prop.STOOL)],
  ['k', furniture(Prop.BOOKSHELF)],
  ['K', furniture(Prop.PANTRY_SHELF)],
  ['P', furniture(Prop.MAIL_SHELF)],
  ['f', furniture(Prop.FIREPLACE)],
  ['o', furniture(Prop.STOVE)],
  ['u', furniture(Prop.CAULDRON)],
  ['q', furniture(Prop.DRESSER)],
  ['x', furniture(Prop.CHEST)],
  ['C', furniture(Prop.COUNTER)],
  ['d', furniture(Prop.LETTER_DESK)],
  ['F', furniture(Prop.FLOWER_TABLE)],
  ['l', furniture(Prop.HOUSE_PLANT)],
  ['L', furniture(Prop.FLOOR_LAMP)],
  ['g', furniture(Prop.GLOBE)],
  ['S', furniture(Prop.SACK)],
  ['E', furniture(Prop.PRODUCE_CRATE)],
  ['G', furniture(Prop.PARCELS)],
  ['B', furniture(Prop.BARREL)],
  ['2', furniture(Prop.WORKBENCH)],
  ['3', wall(Terrain.WALL_BASE, Prop.TOOL_RACK)],
  ['4', furniture(Prop.WOOD_PILE)],
  ['5', furniture(Prop.HAY)],
  ['6', furniture(Prop.TROUGH)],
  ['7', furniture(Prop.NEST)],
  ['Z', furniture(Prop.HOUSE_STAIRS)],
  ['J', furniture(Prop.FLOOR_HATCH)],
]);
