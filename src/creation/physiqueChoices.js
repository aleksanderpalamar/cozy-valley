import { PHYSIQUES, Physique } from '../domain/protagonist/physique.js';
import { ART_PALETTE } from '../library/art/inks.js';
import { paintGrid } from '../people/paintPeople.js';
import { createCanvas } from '../people/peopleCanvas.js';
import { compose, part } from '../people/pixelGrid.js';
import { PHYSIQUE_ICONS, PHYSIQUE_ICON_SIZE } from './art/physiqueShapes.js';
import { createChoiceGroup } from './choiceGroup.js';

const SIZE = Object.freeze({ width: PHYSIQUE_ICON_SIZE, height: PHYSIQUE_ICON_SIZE });
const LABELS = Object.freeze({
  [Physique.FEMININE]: 'Feminino',
  [Physique.MASCULINE]: 'Masculino',
});

const createIcon = (physique) => {
  const { canvas, context } = createCanvas('physique-icon', SIZE);
  const rows = PHYSIQUE_ICONS[physique];
  canvas.setAttribute('aria-hidden', 'true');
  if (context !== null) paintGrid(context, compose(SIZE, [part(0, 0, rows)]), ART_PALETTE);
  return canvas;
};

export const createPhysiqueChoices = (onPick) =>
  createChoiceGroup(
    {
      name: 'physique',
      label: 'Aparência',
      choices: PHYSIQUES.map((physique) => ({
        option: physique,
        label: LABELS[physique],
        picture: createIcon(physique),
      })),
    },
    onPick,
  );
