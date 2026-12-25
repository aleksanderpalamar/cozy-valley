import { PHYSIQUES, Physique } from '../domain/protagonist/physique.js';
import { HeroineSheet } from '../people/heroineSheets.js';
import { createFrameCanvas } from '../people/peopleCanvas.js';
import { createChoiceGroup } from './choiceGroup.js';

const FRONT_FRAME = 0;
const LABELS = Object.freeze({
  [Physique.TYPE_A]: 'Tipo A',
  [Physique.TYPE_B]: 'Tipo B',
});

export const createPhysiqueChoices = (draft, onPick) => {
  const miniatures = PHYSIQUES.map((physique) => ({
    physique,
    ...createFrameCanvas(HeroineSheet.PLAYER, 'look-miniature'),
  }));
  const choices = miniatures.map(({ physique, canvas }) => ({
    option: physique,
    label: LABELS[physique],
    picture: canvas,
  }));
  const { element, render } = createChoiceGroup(
    { name: 'physique', label: 'Aparência', choices },
    onPick,
  );
  return {
    element,
    render(selected) {
      miniatures.forEach(({ physique, draw }) =>
        draw({ physique, look: draft.lookOn(physique) }, FRONT_FRAME),
      );
      render(selected);
    },
  };
};
