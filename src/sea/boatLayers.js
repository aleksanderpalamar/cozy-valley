import { FEET_CENTER_OFFSET_Y } from '../domain/location.js';
import { BoatLayer } from './art/boatSheet.js';

export const RIDER_DROP = 11;
export const RIDER_WATERLINE = FEET_CENTER_OFFSET_Y + RIDER_DROP;
export const LAYER_ORDER = Object.freeze({ [BoatLayer.BACK]: -4, [BoatLayer.FRONT]: 4 });
