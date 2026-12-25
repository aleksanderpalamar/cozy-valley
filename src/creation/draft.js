import { DEFAULT_GENDER, isGender } from '../domain/protagonist/gender.js';
import { LOOK_OPTIONS, LookPart } from '../domain/protagonist/lookCatalog.js';
import { checkName } from '../domain/protagonist/name.js';
import { DEFAULT_PHYSIQUE, isPhysique } from '../domain/protagonist/physique.js';
import { DEFAULT_NAME, createProtagonist } from '../domain/protagonist/protagonist.js';
import { SUGGESTED_LOOKS } from './suggestions.js';

export const createDraft = () => {
  let name = DEFAULT_NAME;
  let physique = DEFAULT_PHYSIQUE;
  let gender = DEFAULT_GENDER;
  let clothes = SUGGESTED_LOOKS[physique];
  let chosenHair = null;

  const lookOn = (body) => ({
    ...clothes,
    hairStyle: chosenHair ?? SUGGESTED_LOOKS[body].hairStyle,
  });

  return {
    lookOn,
    get name() {
      return name;
    },
    get physique() {
      return physique;
    },
    get gender() {
      return gender;
    },
    get look() {
      return lookOn(physique);
    },
    get problem() {
      return checkName(name).problem ?? null;
    },
    get protagonist() {
      const checked = checkName(name);
      if (!checked.ok) return null;
      return createProtagonist({ name: checked.name, physique, gender, look: lookOn(physique) });
    },
    rename(text) {
      name = text;
    },
    embody(option) {
      if (isPhysique(option)) physique = option;
    },
    identify(option) {
      if (isGender(option)) gender = option;
    },
    wear(part, option) {
      if (!LOOK_OPTIONS[part]?.includes(option)) return;
      if (part === LookPart.HAIR_STYLE) chosenHair = option;
      else clothes = { ...clothes, [part]: option };
    },
    restoreLook() {
      clothes = SUGGESTED_LOOKS[physique];
      chosenHair = null;
    },
  };
};
