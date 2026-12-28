import { INTERIOR_LEGEND, furniture, wall } from '../interiorLegend.js';
import { Prop } from '../props.js';
import { Terrain } from '../terrain.js';

export const LIGHTHOUSE_LEGEND = new Map([
  ...INTERIOR_LEGEND,
  ['Z', furniture(Prop.SPIRAL_STAIRS)],
  ['J', furniture(Prop.FLOOR_HATCH)],
  ['H', furniture(Prop.LOOSE_STEPS)],
  ['M', furniture(Prop.GEAR_WORKS)],
  ['O', furniture(Prop.GREAT_LENS)],
  ['U', furniture(Prop.OIL_TANK)],
  ['W', wall(Terrain.WALL_BASE, Prop.GALLERY_GLASS)],
  ['N', furniture(Prop.WINDOW_SEAT)],
  ['Y', furniture(Prop.SHELL_SHELF)],
  ['I', furniture(Prop.HAMMOCK)],
  ['y', furniture(Prop.SPYGLASS)],
]);
