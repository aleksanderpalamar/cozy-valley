import { DEFAULT_LOOK, isLook } from './lookCatalog.js';
import { checkName } from './name.js';

export const DEFAULT_NAME = 'Raposinha';

export const createProtagonist = ({ name = DEFAULT_NAME, look = DEFAULT_LOOK } = {}) => ({
  name,
  look: { ...look },
});

const isCleanName = (name) => {
  const checked = checkName(name);
  return checked.ok && checked.name === name;
};

export const isProtagonist = (protagonist) =>
  isCleanName(protagonist?.name) && isLook(protagonist.look);
