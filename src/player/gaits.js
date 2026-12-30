import { TextureKey } from '../assets.js';
import { FEET_CENTER_OFFSET_Y } from '../domain/location.js';
import { Activity } from '../domain/movement.js';
import { Gait } from '../domain/sea/gait.js';
import { RIDER_WATERLINE } from '../sea/boatLayers.js';
import { AFLOAT_DROP } from '../sea/art/swimmer/swimFrame.js';
import { Stroke } from './strokes.js';

const FEET = Object.freeze({ width: 10, height: 6, offsetX: 9 });
const WET_FEET = Object.freeze({ width: 10, height: 6, offsetX: 23 });
const AFLOAT_BODY = Object.freeze({ width: 22, height: 6, offsetX: 17 });
const HOVER_LINE = 17;
const HULL = Object.freeze({ width: 22, height: 8, offsetX: 3 });

const ON_FOOT = Object.freeze({
  texture: TextureKey.PLAYER,
  feet: FEET,
  speed: 1,
  handling: null,
  shadow: null,
  isAfloat: false,
  waterline: null,
  drop: 0,
  hasGestures: true,
});

const gait = (details) => Object.freeze({ ...ON_FOOT, ...details });

export const GAITS = Object.freeze({
  [Gait.WALK]: gait({
    motions: Object.freeze({ [Activity.IDLE]: Activity.IDLE, [Activity.WALKING]: Activity.WALKING }),
    shadow: Object.freeze({ alpha: 0.8, drop: 0, stretch: 1 }),
  }),
  [Gait.SWIM]: gait({
    texture: TextureKey.SWIMMER,
    feet: WET_FEET,
    speed: 0.78,
    handling: Object.freeze({ grip: 5, drag: 3.2 }),
    motions: Object.freeze({ [Activity.IDLE]: Stroke.HOVER, [Activity.WALKING]: Stroke.KICK }),
    shadow: Object.freeze({ alpha: 0.4, drop: 11, stretch: 1.8 }),
    waterline: HOVER_LINE,
    isAfloat: true,
    hasGestures: false,
  }),
  [Gait.FLOAT]: gait({
    texture: TextureKey.SWIMMER,
    feet: AFLOAT_BODY,
    speed: 0.72,
    handling: Object.freeze({ grip: 4, drag: 2.6 }),
    motions: Object.freeze({ [Activity.IDLE]: Stroke.TREAD, [Activity.WALKING]: Stroke.CRAWL }),
    waterline: FEET_CENTER_OFFSET_Y,
    drop: AFLOAT_DROP,
    isAfloat: true,
    hasGestures: false,
  }),
  [Gait.ROW]: gait({
    feet: HULL,
    waterline: RIDER_WATERLINE,
    isAfloat: true,
    speed: 1.55,
    handling: Object.freeze({ grip: 1.5, drag: 0.9 }),
    motions: Object.freeze({ [Activity.IDLE]: Stroke.DRIFT, [Activity.WALKING]: Stroke.ROW }),
  }),
});
