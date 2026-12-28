import { Headwear, LookPart, Neckwear } from '../domain/protagonist/lookCatalog.js';
import { WARDROBE } from '../people/wardrobe.js';
import { createChoiceGroup } from './choiceGroup.js';

const { HEADWEAR, NECKWEAR } = LookPart;
const NOTHING = Object.freeze({ [HEADWEAR]: Headwear.NONE, [NECKWEAR]: Neckwear.NONE });

const PART_OF = Object.freeze({
  [Headwear.HAT]: HEADWEAR,
  [Headwear.CAP]: HEADWEAR,
  [Headwear.BOW]: HEADWEAR,
  [Neckwear.NECKERCHIEF]: NECKWEAR,
  [Neckwear.SCARF]: NECKWEAR,
});

const choices = Object.entries(PART_OF).map(([option, part]) => ({
  option,
  label: WARDROBE[part].options[option].label,
}));

export const createAccessoryChoices = (draft, onChange) => {
  const toggle = (option) => {
    const part = PART_OF[option];
    draft.wear(part, draft.look[part] === option ? NOTHING[part] : option);
    onChange();
  };
  const group = createChoiceGroup(
    { name: 'accessories', label: 'Acessórios', choices, type: 'checkbox', emptyLabel: 'Nenhum' },
    toggle,
  );
  return {
    element: group.element,
    render() {
      const { headwear, neckwear } = draft.look;
      group.render([headwear, neckwear], (option) => draft.offers(PART_OF[option], option));
    },
  };
};
