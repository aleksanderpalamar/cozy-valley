export const LookPart = Object.freeze({
  FUR: 'fur',
  OUTFIT: 'outfit',
  SCARF: 'scarf',
  HEADWEAR: 'headwear',
});

export const Headwear = Object.freeze({ LEAF: 'leaf', NONE: 'none' });

export const LOOK_OPTIONS = Object.freeze({
  [LookPart.FUR]: Object.freeze([
    'orange',
    'red',
    'honey',
    'cocoa',
    'rose',
    'snow',
    'silver',
    'night',
  ]),
  [LookPart.OUTFIT]: Object.freeze([
    'lake',
    'moss',
    'sky',
    'lavender',
    'plum',
    'berry',
    'navy',
    'cream',
  ]),
  [LookPart.SCARF]: Object.freeze([
    'sun',
    'cherry',
    'pink',
    'lilac',
    'blue',
    'sea',
    'grass',
    'cloud',
  ]),
  [LookPart.HEADWEAR]: Object.freeze([Headwear.LEAF, Headwear.NONE]),
});

export const LOOK_PARTS = Object.freeze(Object.keys(LOOK_OPTIONS));

export const DEFAULT_LOOK = Object.freeze({
  [LookPart.FUR]: 'orange',
  [LookPart.OUTFIT]: 'lake',
  [LookPart.SCARF]: 'sun',
  [LookPart.HEADWEAR]: Headwear.LEAF,
});

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

export const isLook = (look) =>
  isRecord(look) &&
  Object.keys(look).length === LOOK_PARTS.length &&
  LOOK_PARTS.every((part) => LOOK_OPTIONS[part].includes(look[part]));
