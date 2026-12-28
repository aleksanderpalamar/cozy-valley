import { Prop } from '../../domain/props.js';

const look = (columns, { flat = false, lift = 0 } = {}) =>
  Object.freeze({ variants: 1, columns, flat, jitter: 0, lift });

export const LIGHTHOUSE_LOOKS = Object.freeze({
  [Prop.SPIRAL_STAIRS]: look(2),
  [Prop.HOUSE_STAIRS]: look(2),
  [Prop.FLOOR_HATCH]: look(2),
  [Prop.LOOSE_STEPS]: look(1),
  [Prop.GEAR_WORKS]: look(4),
  [Prop.GREAT_LENS]: look(4),
  [Prop.OIL_TANK]: look(2),
  [Prop.GALLERY_GLASS]: look(1, { flat: true, lift: -2 }),
  [Prop.WINDOW_SEAT]: look(2),
  [Prop.SHELL_SHELF]: look(2),
  [Prop.HAMMOCK]: look(3),
});
