import { DEFAULT_GENDER, isGender } from './gender.js';
import { DEFAULT_LOOK, isLook } from './lookCatalog.js';
import { checkName } from './name.js';
import { DEFAULT_PHYSIQUE, isPhysique } from './physique.js';
import { createPronouns, isPronouns } from './pronouns.js';

export const DEFAULT_NAME = 'Ari';

export const createProtagonist = ({
  name = DEFAULT_NAME,
  physique = DEFAULT_PHYSIQUE,
  gender = DEFAULT_GENDER,
  pronouns = createPronouns(),
  look = DEFAULT_LOOK,
} = {}) => ({
  name,
  physique,
  gender,
  pronouns: { ...pronouns },
  look: { ...look },
});

const isCleanName = (name) => {
  const checked = checkName(name);
  return checked.ok && checked.name === name;
};

export const isProtagonist = (protagonist) =>
  isCleanName(protagonist?.name) &&
  isPhysique(protagonist.physique) &&
  isGender(protagonist.gender) &&
  isPronouns(protagonist.pronouns) &&
  isLook(protagonist.look);
