import { DEFAULT_LOOK, isLook } from './lookCatalog.js';
import { checkName } from './name.js';
import { DEFAULT_PHYSIQUE, isPhysique } from './physique.js';

export const DEFAULT_NAME = 'Ari';

export const createProtagonist = ({
  name = DEFAULT_NAME,
  physique = DEFAULT_PHYSIQUE,
  look = DEFAULT_LOOK,
} = {}) => ({
  name,
  physique,
  look: { ...look },
});

const isCleanName = (name) => {
  const checked = checkName(name);
  return checked.ok && checked.name === name;
};

export const isProtagonist = (protagonist) =>
  isCleanName(protagonist?.name) &&
  isPhysique(protagonist.physique) &&
  isLook(protagonist.look);
