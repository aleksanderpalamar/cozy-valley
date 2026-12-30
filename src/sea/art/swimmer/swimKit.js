import { ItemId } from '../../../domain/items.js';
import { Physique } from '../../../domain/protagonist/physique.js';
import { dye } from '../../../people/pixelGrid.js';
import { SUIT_DYE } from '../gearParts.js';

const ramp = (...inks) => Object.freeze(inks);

const SKIN = ramp('b', 'c', 'c');
const SHADED_SKIN = ramp('a', 'b', 'b');
const CLOTH = ramp('t', 'u', 'v');
const SHADED_CLOTH = ramp('t', 't', 'u');
const WHITE_SLEEVE = ramp('P', 'Q', 'S');
const SHADED_SLEEVE = ramp('P', 'P', 'Q');
const RUBBER = ramp('1', '2', '3');
const SHADED_RUBBER = ramp('1', '1', '2');

export const FIN_RAMP = ramp('6', '0', '0');

const suited = Object.freeze({
  near: Object.freeze({ sleeve: RUBBER, shorts: RUBBER, skin: RUBBER }),
  far: Object.freeze({ sleeve: SHADED_RUBBER, shorts: SHADED_RUBBER, skin: SHADED_RUBBER }),
});

const dressed = (physique) => {
  const isRolled = physique === Physique.MASCULINE;
  return {
    near: { sleeve: isRolled ? WHITE_SLEEVE : CLOTH, shorts: CLOTH, skin: SKIN },
    far: { sleeve: isRolled ? SHADED_SLEEVE : SHADED_CLOTH, shorts: SHADED_CLOTH, skin: SHADED_SKIN },
  };
};

export const createKit = (physique, gear) => {
  const wears = (itemId) => gear.includes(itemId);
  const isSuited = wears(ItemId.DIVING_SUIT);
  return {
    physique,
    inks: isSuited ? suited : dressed(physique),
    hasTank: wears(ItemId.AIR_TANK),
    hasMask: wears(ItemId.DIVING_MASK),
    hasFins: wears(ItemId.FINS),
    hasLantern: wears(ItemId.SEA_LANTERN),
    dress: (pieces) => (isSuited ? pieces.map((piece) => dye(piece, SUIT_DYE)) : pieces),
  };
};
