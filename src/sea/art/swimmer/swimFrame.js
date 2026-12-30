import { FEET_CENTER_OFFSET_Y } from '../../../domain/location.js';

export const SWIM_FRAME = Object.freeze({ width: 56, height: 56 });
export const HEADROOM = 4;
export const WATER_ROW = 34;
export const WATERLINE = WATER_ROW - SWIM_FRAME.height / 2;
export const AFLOAT_DROP = FEET_CENTER_OFFSET_Y - WATERLINE;

export const MIDDLE = SWIM_FRAME.width / 2;
export const SIDES = Object.freeze([-1, 1]);
export const TURN = Math.PI * 2;
