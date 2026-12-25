export const LookPart = Object.freeze({
  SKIN: 'skin',
  HAIR_STYLE: 'hairStyle',
  HAIR_COLOR: 'hairColor',
  OUTFIT: 'outfit',
  SCARF: 'scarf',
  HEADWEAR: 'headwear',
});

export const HairStyle = Object.freeze({
  BOB: 'bob',
  SHORT: 'short',
  LONG: 'long',
  BRAIDS: 'braids',
  PONYTAIL: 'ponytail',
  BUN: 'bun',
  CURLY: 'curly',
  AFRO: 'afro',
});

export const Headwear = Object.freeze({ LEAF: 'leaf', NONE: 'none' });

export const LOOK_OPTIONS = Object.freeze({
  [LookPart.SKIN]: Object.freeze([
    'rosy',
    'fair',
    'golden',
    'olive',
    'tan',
    'bronze',
    'brown',
    'deep',
  ]),
  [LookPart.HAIR_STYLE]: Object.freeze(Object.values(HairStyle)),
  [LookPart.HAIR_COLOR]: Object.freeze([
    'copper',
    'red',
    'honey',
    'chestnut',
    'coffee',
    'black',
    'silver',
    'rose',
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
  [LookPart.SKIN]: 'fair',
  [LookPart.HAIR_STYLE]: HairStyle.BRAIDS,
  [LookPart.HAIR_COLOR]: 'copper',
  [LookPart.OUTFIT]: 'lake',
  [LookPart.SCARF]: 'sun',
  [LookPart.HEADWEAR]: Headwear.LEAF,
});

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

export const isLook = (look) =>
  isRecord(look) &&
  Object.keys(look).length === LOOK_PARTS.length &&
  LOOK_PARTS.every((part) => LOOK_OPTIONS[part].includes(look[part]));
