import { LOOK_PARTS } from '../domain/protagonist/lookCatalog.js';
import { MAX_NAME_LENGTH } from '../domain/protagonist/name.js';
import { createElement } from '../hud/elements.js';
import { NAME_PROBLEMS } from './creationMessages.js';
import { createFoxPreview } from './foxPreview.js';
import { createLookChoices } from './lookChoices.js';

const PROBLEM_ID = 'fox-name-problem';

const createNameField = (draft, onRename) => {
  const input = createElement('input', 'fox-name');
  Object.assign(input, {
    type: 'text',
    value: draft.name,
    maxLength: MAX_NAME_LENGTH,
    autocomplete: 'off',
    spellcheck: false,
  });
  input.setAttribute('aria-describedby', PROBLEM_ID);
  input.addEventListener('input', () => onRename(input.value));
  const problem = createElement('span', 'fox-problem');
  problem.id = PROBLEM_ID;
  problem.setAttribute('role', 'alert');
  const field = createElement('label', 'fox-name-field', 'Nome');
  field.append(input);
  return { field, input, problem };
};

const createAction = (label, type, onClick = () => {}) => {
  const button = createElement('button', 'dialog-option', label);
  button.type = type;
  button.addEventListener('click', onClick);
  return button;
};

export const createFoxEditor = ({ draft, back, start }, choose) => {
  const update = (change) => {
    change();
    render();
  };
  const name = createNameField(draft, (text) => update(() => draft.rename(text)));
  const choices = LOOK_PARTS.map((part) => [
    part,
    createLookChoices(part, (option) => update(() => draft.wear(part, option))),
  ]);
  const startButton = createAction(start.label, 'submit');
  const render = () => {
    const { problem, look } = draft;
    name.problem.textContent = problem === null ? '' : NAME_PROBLEMS[problem];
    name.input.setAttribute('aria-invalid', String(problem !== null));
    startButton.disabled = problem !== null;
    choices.forEach(([part, { render: renderChoice }]) => renderChoice(look[part]));
  };

  const fields = createElement('div', 'fox-fields');
  fields.append(name.field, name.problem, ...choices.map(([, { element }]) => element));
  const actions = createElement('div', 'dialog-options');
  actions.append(
    createAction(back.label, 'button', () => choose(back.choice)),
    createAction('Aparência original', 'button', () => update(draft.restoreLook)),
    startButton,
  );
  const editor = createElement('form', 'fox-editor');
  editor.append(createFoxPreview(draft), fields, actions);
  editor.addEventListener('submit', (event) => {
    event.preventDefault();
    if (draft.problem === null) choose(start.choice);
  });
  render();
  return editor;
};
