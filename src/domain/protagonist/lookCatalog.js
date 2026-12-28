export const LookPart = Object.freeze({
  SKIN: 'skin',
  HAIR_STYLE: 'hairStyle',
  HAIR_COLOR: 'hairColor',
  FACIAL_HAIR: 'facialHair',
  FACIAL_HAIR_COLOR: 'facialHairColor',
  OUTFIT: 'outfit',
  HEADWEAR: 'headwear',
  NECKWEAR: 'neckwear',
  ACCESSORY_COLOR: 'accessoryColor',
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
  QUIFF: 'quiff',
  SPIKY: 'spiky',
  SIDE_PART: 'side-part',
  BUZZ: 'buzz',
  TOPKNOT: 'topknot',
});

export const FacialHair = Object.freeze({
  NONE: 'none',
  SHORT_BEARD: 'short-beard',
  FULL_BEARD: 'full-beard',
  MUSTACHE: 'mustache',
  LONG_MUSTACHE: 'long-mustache',
});

export const Headwear = Object.freeze({ NONE: 'none', HAT: 'hat', CAP: 'cap', BOW: 'bow' });

export const Neckwear = Object.freeze({
  NONE: 'none',
  NECKERCHIEF: 'neckerchief',
  SCARF: 'scarf',
});

const HAIR_COLORS = Object.freeze([
  'copper',
  'red',
  'honey',
  'chestnut',
  'coffee',
  'black',
  'silver',
  'rose',
]);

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
  [LookPart.HAIR_COLOR]: HAIR_COLORS,
  [LookPart.FACIAL_HAIR]: Object.freeze(Object.values(FacialHair)),
  [LookPart.FACIAL_HAIR_COLOR]: HAIR_COLORS,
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
  [LookPart.HEADWEAR]: Object.freeze(Object.values(Headwear)),
  [LookPart.NECKWEAR]: Object.freeze(Object.values(Neckwear)),
  [LookPart.ACCESSORY_COLOR]: Object.freeze([
    'sun',
    'cherry',
    'pink',
    'lilac',
    'blue',
    'sea',
    'grass',
    'cloud',
  ]),
});

export const LOOK_PARTS = Object.freeze(Object.keys(LOOK_OPTIONS));

export const DEFAULT_LOOK = Object.freeze({
  [LookPart.SKIN]: 'fair',
  [LookPart.HAIR_STYLE]: HairStyle.BRAIDS,
  [LookPart.HAIR_COLOR]: 'copper',
  [LookPart.FACIAL_HAIR]: FacialHair.NONE,
  [LookPart.FACIAL_HAIR_COLOR]: 'copper',
  [LookPart.OUTFIT]: 'lake',
  [LookPart.HEADWEAR]: Headwear.NONE,
  [LookPart.NECKWEAR]: Neckwear.SCARF,
  [LookPart.ACCESSORY_COLOR]: 'sun',
});

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

export const isLook = (look) =>
  isRecord(look) &&
  Object.keys(look).length === LOOK_PARTS.length &&
  LOOK_PARTS.every((part) => LOOK_OPTIONS[part].includes(look[part]));
