import { GENDERS, Gender } from '../domain/protagonist/gender.js';
import { createChoiceGroup } from './choiceGroup.js';

const LABELS = Object.freeze({
  [Gender.MAN]: 'Homem',
  [Gender.WOMAN]: 'Mulher',
  [Gender.NON_BINARY]: 'Não binário',
  [Gender.UNDISCLOSED]: 'Prefiro não informar',
});

export const createGenderChoices = (onPick) =>
  createChoiceGroup(
    {
      name: 'gender',
      label: 'Identidade de gênero',
      choices: GENDERS.map((option) => ({ option, label: LABELS[option] })),
    },
    onPick,
  );
