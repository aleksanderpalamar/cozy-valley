import { composeLine } from '../domain/protagonist/composeLine.js';
import {
  AGREEMENTS,
  Agreement,
  MAX_PRONOUN_LENGTH,
  PRONOUN_KINDS,
  PronounKind,
} from '../domain/protagonist/pronouns.js';
import { narratorVoice } from '../domain/protagonist/voice.js';
import { createElement } from '../hud/elements.js';
import { createChoiceGroup } from './choiceGroup.js';
import { PRONOUN_PROBLEMS } from './creationMessages.js';

const KIND_LABELS = Object.freeze({
  [PronounKind.HE]: 'Ele/Dele',
  [PronounKind.SHE]: 'Ela/Dela',
  [PronounKind.THEY]: 'Elu/Delu',
  [PronounKind.CUSTOM]: 'Personalizar',
  [PronounKind.UNDISCLOSED]: 'Prefiro não informar',
});

const AGREEMENT_LABELS = Object.freeze({
  [Agreement.FEMININE]: 'Bem-vinda',
  [Agreement.MASCULINE]: 'Bem-vindo',
  [Agreement.NEUTRAL]: 'Boas-vindas',
});

const PROBLEM_ID = 'pronoun-problem';
const SAMPLE =
  '“{Bem-vinda|Bem-vindo|Boas-vindas}, {nome}! Gente, {ela} chegou! A horta da fazenda é {dela}.”';

const toChoices = (options, labels) =>
  options.map((option) => ({ option, label: labels[option] }));

const createWordField = (label, example, onInput) => {
  const input = createElement('input', 'look-name');
  Object.assign(input, {
    type: 'text',
    maxLength: MAX_PRONOUN_LENGTH,
    placeholder: example,
    autocomplete: 'off',
    autocapitalize: 'none',
    spellcheck: false,
  });
  input.setAttribute('aria-describedby', PROBLEM_ID);
  input.addEventListener('input', () => onInput(input.value));
  const field = createElement('label', 'look-name-field', label);
  field.append(input);
  return { field, input };
};

export const createPronounChoices = ({ onPick, onSpell }) => {
  const kinds = createChoiceGroup(
    { name: 'pronouns', label: 'Pronomes', choices: toChoices(PRONOUN_KINDS, KIND_LABELS) },
    onPick,
  );
  const subject = createWordField('Pronome', 'ile', (text) => onSpell({ subject: text }));
  const possessive = createWordField('Posse', 'dile', (text) => onSpell({ possessive: text }));
  const agreements = createChoiceGroup(
    { name: 'agreement', label: 'Tratamento', choices: toChoices(AGREEMENTS, AGREEMENT_LABELS) },
    (agreement) => onSpell({ agreement }),
  );
  const problem = createElement('span', 'look-problem');
  problem.id = PROBLEM_ID;
  problem.setAttribute('role', 'alert');
  const sample = createElement('p', 'pronoun-sample');
  const custom = createElement('div', 'pronoun-custom');
  custom.append(subject.field, possessive.field, agreements.element, sample, problem);
  const element = createElement('div', 'pronoun-choices');
  element.append(kinds.element, custom);

  return {
    element,
    render({ pronounKind, spelledPronouns, pronounProblem, protagonist }) {
      kinds.render(pronounKind);
      custom.hidden = pronounKind !== PronounKind.CUSTOM;
      subject.input.value = spelledPronouns.subject;
      possessive.input.value = spelledPronouns.possessive;
      agreements.render(spelledPronouns.agreement);
      problem.textContent = pronounProblem === null ? '' : PRONOUN_PROBLEMS[pronounProblem];
      sample.textContent =
        protagonist === null ? '' : composeLine(SAMPLE, narratorVoice(protagonist));
    },
  };
};
