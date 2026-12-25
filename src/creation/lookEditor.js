import { LOOK_PARTS } from '../domain/protagonist/lookCatalog.js';
import { MAX_NAME_LENGTH } from '../domain/protagonist/name.js';
import { createElement } from '../hud/elements.js';
import { NAME_PROBLEMS, PRIVACY_NOTE } from './creationMessages.js';
import { createGenderChoices } from './genderChoices.js';
import { createLookPreview } from './lookPreview.js';
import { createLookChoices } from './lookChoices.js';
import { createPhysiqueChoices } from './physiqueChoices.js';
import { createPronounChoices } from './pronounChoices.js';

const PROBLEM_ID = 'look-name-problem';

const createNameField = (draft, onRename) => {
  const input = createElement('input', 'look-name');
  Object.assign(input, {
    type: 'text',
    value: draft.name,
    maxLength: MAX_NAME_LENGTH,
    autocomplete: 'off',
    spellcheck: false,
  });
  input.setAttribute('aria-describedby', PROBLEM_ID);
  input.addEventListener('input', () => onRename(input.value));
  const problem = createElement('span', 'look-problem');
  problem.id = PROBLEM_ID;
  problem.setAttribute('role', 'alert');
  const field = createElement('label', 'look-name-field', 'Nome');
  field.append(input);
  const element = createElement('div', 'look-name-block');
  element.append(field, problem);
  return { element, input, problem };
};

const createAction = (label, type, onClick = () => {}) => {
  const button = createElement('button', 'dialog-option', label);
  button.type = type;
  button.addEventListener('click', onClick);
  return button;
};

export const createLookEditor = ({ draft, back, start }, choose) => {
  const update = (change) => {
    change();
    render();
  };
  const name = createNameField(draft, (text) => update(() => draft.rename(text)));
  const physiques = createPhysiqueChoices(draft, (option) => update(() => draft.embody(option)));
  const genders = createGenderChoices((option) => update(() => draft.identify(option)));
  const pronouns = createPronounChoices({
    onPick: (option) => update(() => draft.addressAs(option)),
    onSpell: (words) => update(() => draft.spell(words)),
  });
  const choices = LOOK_PARTS.map((part) => [
    part,
    createLookChoices(part, (option) => update(() => draft.wear(part, option))),
  ]);
  const startButton = createAction(start.label, 'submit');
  const render = () => {
    const { problem, physique, gender, look } = draft;
    name.problem.textContent = problem === null ? '' : NAME_PROBLEMS[problem];
    name.input.setAttribute('aria-invalid', String(problem !== null));
    startButton.disabled = draft.protagonist === null;
    physiques.render(physique);
    genders.render(gender);
    pronouns.render(draft);
    choices.forEach(([part, { render: renderChoice }]) => renderChoice(look[part]));
  };

  const fields = createElement('div', 'look-fields');
  fields.append(
    name.element,
    physiques.element,
    genders.element,
    pronouns.element,
    createElement('p', 'look-privacy', PRIVACY_NOTE),
    ...choices.map(([, { element }]) => element),
  );
  const actions = createElement('div', 'dialog-options');
  actions.append(
    createAction(back.label, 'button', () => choose(back.choice)),
    createAction('Aparência original', 'button', () => update(() => draft.restoreLook())),
    startButton,
  );
  const editor = createElement('form', 'look-editor');
  editor.append(createLookPreview(draft), fields, actions);
  editor.addEventListener('submit', (event) => {
    event.preventDefault();
    if (draft.protagonist !== null) choose(start.choice);
  });
  render();
  return editor;
};
