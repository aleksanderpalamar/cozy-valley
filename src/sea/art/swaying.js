import { Prop } from '../../domain/props.js';

const ROOT = 81;

const REACH = Object.freeze({
  [Prop.SEAGRASS]: 2,
  [Prop.KELP]: 3,
  [Prop.GLOW_WEED]: 2,
  [Prop.ANEMONE]: 1,
  [Prop.SEA_PEN]: 1,
  [Prop.SEA_FAN]: 1,
});
const HEIGHT_FOR_FULL_SWAY = 40;

export const SWAY_STEPS = Object.freeze([-1, 0, 1]);

export const isSwaying = (type) => type in REACH;

export const swayName = (name, step) => (step === 0 ? name : `${name}~${step}`);

export const bend = (type, { width, height, cells }, step) => {
  const shiftAt = (row) => {
    const up = Math.max(0, ROOT - row) / HEIGHT_FOR_FULL_SWAY;
    return Math.round(step * REACH[type] * Math.min(1, up * 1.6));
  };
  return {
    width,
    height,
    cells: cells.map((_, index) => {
      const row = Math.floor(index / width);
      const column = (index % width) - shiftAt(row);
      return column >= 0 && column < width ? cells[row * width + column] : null;
    }),
  };
};
