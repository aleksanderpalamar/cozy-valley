import { LOOK_OPTIONS } from '../domain/protagonist/lookCatalog.js';
import { WARDROBE } from '../people/wardrobe.js';
import { createChoiceGroup } from './choiceGroup.js';

export const createLookChoices = (part, onPick) => {
  const { label, swatch, options } = WARDROBE[part];
  const choices = LOOK_OPTIONS[part].map((option) => ({
    option,
    label: options[option].label,
    ink: swatch === null ? null : options[option].inks[swatch],
  }));
  return createChoiceGroup({ name: part, label, choices }, onPick);
};
