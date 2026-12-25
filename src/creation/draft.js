import { isGender } from '../domain/protagonist/gender.js';
import { LOOK_OPTIONS, LookPart } from '../domain/protagonist/lookCatalog.js';
import { checkName } from '../domain/protagonist/name.js';
import { isPhysique } from '../domain/protagonist/physique.js';
import { createProtagonist } from '../domain/protagonist/protagonist.js';
import { createPronounDraft } from './pronounDraft.js';
import { SUGGESTED_LOOKS } from './suggestions.js';

export const createDraft = (current = null) => {
  const initial = current ?? createProtagonist();
  const pronounDraft = createPronounDraft(initial.pronouns);
  let { name, physique, gender } = initial;
  let clothes = current?.look ?? SUGGESTED_LOOKS[physique];
  let chosenHair = current?.look.hairStyle ?? null;

  const lookOn = (body) => ({
    ...clothes,
    hairStyle: chosenHair ?? SUGGESTED_LOOKS[body].hairStyle,
  });

  return {
    lookOn,
    addressAs: pronounDraft.choose,
    spell: pronounDraft.spell,
    get name() {
      return name;
    },
    get physique() {
      return physique;
    },
    get gender() {
      return gender;
    },
    get pronounKind() {
      return pronounDraft.kind;
    },
    get spelledPronouns() {
      return pronounDraft.spelled;
    },
    get look() {
      return lookOn(physique);
    },
    get problem() {
      return checkName(name).problem ?? null;
    },
    get pronounProblem() {
      return pronounDraft.problem;
    },
    get protagonist() {
      const checked = checkName(name);
      const { pronouns } = pronounDraft;
      if (!checked.ok || pronouns === null) return null;
      const look = lookOn(physique);
      return createProtagonist({ name: checked.name, physique, gender, pronouns, look });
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
