import { TextureKey } from '../assets.js';
import { Activity } from '../domain/movement.js';
import { Gait } from '../domain/sea/gait.js';
import { RIDER_WATERLINE } from '../sea/boatLayers.js';
import { Stroke } from './strokes.js';

const FEET = Object.freeze({ width: 10, height: 6, offsetX: 9 });
const WET_FEET = Object.freeze({ width: 10, height: 6, offsetX: 15 });
const HULL = Object.freeze({ width: 22, height: 8, offsetX: 3 });

const gait = (details) =>
  Object.freeze({ texture: TextureKey.PLAYER, feet: FEET, speed: 1, handling: null, shadow: null, visibleHeight: null, waterline: null, hasGestures: true, ...details });

export const GAITS = Object.freeze({
  [Gait.WALK]: gait({
    motions: Object.freeze({ [Activity.IDLE]: Activity.IDLE, [Activity.WALKING]: Activity.WALKING }),
    shadow: Object.freeze({ alpha: 0.8, drop: 0 }),
  }),
  [Gait.SWIM]: gait({
    texture: TextureKey.SWIMMER,
    feet: WET_FEET,
    speed: 0.78,
    handling: Object.freeze({ grip: 5, drag: 3.2 }),
    motions: Object.freeze({ [Activity.IDLE]: Stroke.TREAD, [Activity.WALKING]: Stroke.KICK }),
    shadow: Object.freeze({ alpha: 0.4, drop: 9 }),
    hasGestures: false,
  }),
  [Gait.FLOAT]: gait({
    texture: TextureKey.SWIMMER,
    feet: WET_FEET,
    speed: 0.72,
    handling: Object.freeze({ grip: 4, drag: 2.6 }),
    motions: Object.freeze({ [Activity.IDLE]: Stroke.TREAD, [Activity.WALKING]: Stroke.TREAD }),
    visibleHeight: 24,
    hasGestures: false,
  }),
  [Gait.ROW]: gait({
    feet: HULL,
    waterline: RIDER_WATERLINE,
    speed: 1.55,
    handling: Object.freeze({ grip: 1.5, drag: 0.9 }),
    motions: Object.freeze({ [Activity.IDLE]: Stroke.DRIFT, [Activity.WALKING]: Stroke.ROW }),
  }),
});
