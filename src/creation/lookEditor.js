import { Headwear, LookPart, Neckwear } from '../domain/protagonist/lookCatalog.js';
import { listOffers } from '../domain/protagonist/fitting.js';
import { MAX_NAME_LENGTH } from '../domain/protagonist/name.js';
import { createElement } from '../hud/elements.js';
import { createAccessoryChoices } from './accessoryChoices.js';
import { NAME_PROBLEMS } from './creationMessages.js';
import { createLookPreview } from './lookPreview.js';
import { createLookChoices } from './lookChoices.js';
import { createPhysiqueChoices } from './physiqueChoices.js';

const PROBLEM_ID = 'look-name-problem';
const CATALOG_PARTS = Object.freeze([
  LookPart.SKIN,
  LookPart.HAIR_STYLE,
  LookPart.HAIR_COLOR,
  LookPart.FACIAL_HAIR,
  LookPart.FACIAL_HAIR_COLOR,
  LookPart.OUTFIT,
]);

const hasAccessory = ({ headwear, neckwear }) =>
  headwear !== Headwear.NONE || neckwear !== Neckwear.NONE;

const VISIBILITY = Object.freeze({
  [LookPart.FACIAL_HAIR]: ({ physique }) => listOffers(physique, LookPart.FACIAL_HAIR).length > 1,
  [LookPart.FACIAL_HAIR_COLOR]: ({ hasFacialHair }) => hasFacialHair,
  [LookPart.ACCESSORY_COLOR]: ({ look }) => hasAccessory(look),
});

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
  const physiques = createPhysiqueChoices((option) => update(() => draft.embody(option)));
  const createPart = (part) => [
    part,
    createLookChoices(part, (option) => update(() => draft.wear(part, option))),
  ];
  const catalog = CATALOG_PARTS.map(createPart);
  const accessories = createAccessoryChoices(draft, () => render());
  const accessoryColor = createPart(LookPart.ACCESSORY_COLOR);
  const startButton = createAction(start.label, 'submit');
  const render = () => {
    const { problem, physique, look } = draft;
    name.problem.textContent = problem === null ? '' : NAME_PROBLEMS[problem];
    name.input.setAttribute('aria-invalid', String(problem !== null));
    startButton.disabled = draft.protagonist === null;
    physiques.render(physique);
    accessories.render();
    [...catalog, accessoryColor].forEach(([part, group]) => {
      group.render(look[part], (option) => draft.offers(part, option));
      group.show(VISIBILITY[part]?.(draft) ?? true);
    });
  };

  const fields = createElement('div', 'look-fields');
  fields.append(
    name.element,
    physiques.element,
    ...catalog.map(([, { element }]) => element),
    accessories.element,
    accessoryColor[1].element,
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
