import { createElement } from './elements.js';
import { createField, createNativeButton, createSelect, keepTyping } from './fields.js';
import { createSketches } from './sketches.js';

const TEXT_ROWS = 7;
const NO_CASE = Object.freeze({ id: null, name: 'Nenhuma' });

const createInput = (tag, value, limit, onInput) => {
  const input = createElement(tag, 'journal-input');
  Object.assign(input, { value, maxLength: limit, autocomplete: 'off' });
  input.addEventListener('input', () => onInput(input.value));
  return input;
};

const createText = (draft, limits, onDraft) => {
  const counter = createElement('span', 'journal-counter');
  const count = (text) => {
    counter.textContent = `${text.length}/${limits.text}`;
  };
  const input = createInput('textarea', draft.text, limits.text, (text) => {
    count(text);
    onDraft({ text });
  });
  input.rows = TEXT_ROWS;
  count(draft.text);
  const field = createField('Texto', input);
  field.append(counter);
  return field;
};

const createReference = ({ label, sketches }, index, onDrop) => {
  const chip = createElement('li', 'journal-reference');
  if (sketches.length > 0) chip.append(createSketches(sketches));
  chip.append(createElement('span', '', label));
  const drop = createNativeButton('journal-tool', '×', () => onDrop(index));
  drop.setAttribute('aria-label', `Tirar ${label}`);
  chip.append(drop);
  return chip;
};

const createReferencePicker = (groups, onAdd) => {
  const select = createElement('select', 'journal-input');
  select.append(new Option('Escolher…', ''));
  groups.forEach(({ name, choices }, groupIndex) => {
    const group = createElement('optgroup', '');
    group.label = name;
    group.append(...choices.map(({ label }, index) => new Option(label, `${groupIndex}:${index}`)));
    select.append(group);
  });
  select.addEventListener('change', () => {
    if (select.value === '') return;
    const [groupIndex, index] = select.value.split(':').map(Number);
    onAdd(groups[groupIndex].choices[index].reference);
  });
  return createField('Juntar uma referência', select);
};

const createReferences = ({ refs, referenceGroups }, { onReference, onDrop }) => {
  const list = createElement('ul', 'journal-references');
  list.setAttribute('aria-label', 'Referências');
  list.append(...refs.map((reference, index) => createReference(reference, index, onDrop)));
  const picker = referenceGroups.length > 0 ? [createReferencePicker(referenceGroups, onReference)] : [];
  return [...(refs.length > 0 ? [list] : []), ...picker];
};

export const createJournalForm = (form, handlers) => {
  const { draft, limits, kinds, cases } = form;
  const { onDraft, onSave, onDiscard } = handlers;
  const element = createElement('div', 'journal-form');
  const row = createElement('div', 'journal-row');
  row.append(
    createField('Isto é', createSelect(kinds, draft.kind, (kind) => onDraft({ kind }))),
    createField('Investigação', createSelect([NO_CASE, ...cases], draft.caseId, (caseId) => onDraft({ caseId }))),
  );
  const moves = createElement('div', 'journal-row');
  moves.append(
    createNativeButton('panel-option', 'Salvar', onSave),
    createNativeButton('panel-option', 'Descartar', onDiscard),
  );
  element.append(
    createField('Título', createInput('input', draft.title, limits.title, (title) => onDraft({ title }))),
    createText(draft, limits, onDraft),
    row,
    ...createReferences(form, handlers),
    moves,
  );
  keepTyping(element);
  return element;
};
