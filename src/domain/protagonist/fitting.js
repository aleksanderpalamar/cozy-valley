import { FacialHair, HairStyle, Headwear, LOOK_OPTIONS, LookPart } from './lookCatalog.js';
import { Physique } from './physique.js';

const OFFERS = Object.freeze({
  [Physique.FEMININE]: Object.freeze({
    [LookPart.HAIR_STYLE]: Object.freeze([
      HairStyle.BOB,
      HairStyle.SHORT,
      HairStyle.LONG,
      HairStyle.BRAIDS,
      HairStyle.PONYTAIL,
      HairStyle.BUN,
      HairStyle.CURLY,
      HairStyle.AFRO,
    ]),
    [LookPart.FACIAL_HAIR]: Object.freeze([FacialHair.NONE]),
  }),
  [Physique.MASCULINE]: Object.freeze({
    [LookPart.HAIR_STYLE]: Object.freeze([
      HairStyle.SHORT,
      HairStyle.QUIFF,
      HairStyle.SPIKY,
      HairStyle.SIDE_PART,
      HairStyle.BUZZ,
      HairStyle.TOPKNOT,
      HairStyle.LONG,
      HairStyle.PONYTAIL,
      HairStyle.CURLY,
      HairStyle.AFRO,
    ]),
    [LookPart.HEADWEAR]: Object.freeze([Headwear.NONE, Headwear.HAT, Headwear.CAP]),
  }),
});

export const listOffers = (physique, part) => OFFERS[physique][part] ?? LOOK_OPTIONS[part];

export const isOffered = (physique, part, option) => listOffers(physique, part).includes(option);
