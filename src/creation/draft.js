import { DEFAULT_LOOK, LOOK_OPTIONS } from '../domain/protagonist/lookCatalog.js';
import { checkName } from '../domain/protagonist/name.js';
import { DEFAULT_NAME, createProtagonist } from '../domain/protagonist/protagonist.js';

export const createDraft = () => {
  let name = DEFAULT_NAME;
  let look = DEFAULT_LOOK;

  return {
    get name() {
      return name;
    },
    get look() {
      return look;
    },
    get problem() {
      return checkName(name).problem ?? null;
    },
    get protagonist() {
      const checked = checkName(name);
      return checked.ok ? createProtagonist({ name: checked.name, look }) : null;
    },
    rename(text) {
      name = text;
    },
    wear(part, option) {
      if (LOOK_OPTIONS[part]?.includes(option)) look = { ...look, [part]: option };
    },
    restoreLook() {
      look = DEFAULT_LOOK;
    },
  };
};
