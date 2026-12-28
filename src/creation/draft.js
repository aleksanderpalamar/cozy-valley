import { isOffered } from '../domain/protagonist/fitting.js';
import { FacialHair, LOOK_OPTIONS, LOOK_PARTS } from '../domain/protagonist/lookCatalog.js';
import { checkName } from '../domain/protagonist/name.js';
import { isPhysique } from '../domain/protagonist/physique.js';
import { createProtagonist } from '../domain/protagonist/protagonist.js';
import { SUGGESTED_LOOKS } from './suggestions.js';

const listChosen = ({ look } = {}) => {
  if (look === undefined) return {};
  const { facialHairColor, ...chosen } = look;
  return facialHairColor === look.hairColor ? chosen : look;
};

export const createDraft = (current = null) => {
  const initial = current ?? createProtagonist();
  let { name, physique } = initial;
  let chosen = listChosen(current ?? undefined);

  const isKept = (body, part, option) =>
    body === current?.physique && option === current.look[part];

  const fits = (body, part, option) =>
    option !== undefined && (isOffered(body, part, option) || isKept(body, part, option));

  const lookOn = (body) => {
    const suggested = SUGGESTED_LOOKS[body];
    const look = Object.fromEntries(
      LOOK_PARTS.map((part) => [part, fits(body, part, chosen[part]) ? chosen[part] : suggested[part]]),
    );
    return { ...look, facialHairColor: chosen.facialHairColor ?? look.hairColor };
  };

  return {
    lookOn,
    get name() {
      return name;
    },
    get physique() {
      return physique;
    },
    get look() {
      return lookOn(physique);
    },
    get hasFacialHair() {
      return lookOn(physique).facialHair !== FacialHair.NONE;
    },
    get problem() {
      return checkName(name).problem ?? null;
    },
    get protagonist() {
      const checked = checkName(name);
      return checked.ok
        ? createProtagonist({ name: checked.name, physique, look: lookOn(physique) })
        : null;
    },
    offers: (part, option) => isOffered(physique, part, option),
    rename(text) {
      name = text;
    },
    embody(option) {
      if (isPhysique(option)) physique = option;
    },
    wear(part, option) {
      if (LOOK_OPTIONS[part]?.includes(option)) chosen = { ...chosen, [part]: option };
    },
    restoreLook() {
      chosen = {};
    },
  };
};
