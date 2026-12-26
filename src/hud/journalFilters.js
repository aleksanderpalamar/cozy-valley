import { createElement } from './elements.js';
import { createField, createNativeButton, createSelect, keepTyping } from './fields.js';
import { NO_FILTERS } from '../journal/filters.js';

const QUERY_LENGTH = 60;
const SELECTS = Object.freeze({
  caseId: { label: 'Investigação', all: 'Todas' },
  category: { label: 'Tipo', all: 'Todos' },
  regionId: { label: 'Lugar', all: 'Todos' },
});

const createSearch = (query, onFilter) => {
  const input = createElement('input', 'journal-input');
  Object.assign(input, { type: 'search', value: query, maxLength: QUERY_LENGTH, autocomplete: 'off', enterKeyHint: 'search' });
  input.addEventListener('input', () => onFilter({ query: input.value }));
  return input;
};

const createChoices = (filters, onFilter) =>
  Object.entries(SELECTS)
    .filter(([name]) => filters.choices[name].length > 1)
    .map(([name, { label, all }]) => {
      const choices = [{ id: null, name: all }, ...filters.choices[name]];
      return createField(label, createSelect(choices, filters[name], (value) => onFilter({ [name]: value })));
    });

export const createJournalFilters = (filters, onFilter) => {
  const bar = createElement('div', 'journal-filters');
  const build = (values) => {
    const reset = createNativeButton('journal-tool', 'Limpar', () => {
      onFilter(NO_FILTERS);
      build({ ...NO_FILTERS, choices: filters.choices });
    });
    bar.replaceChildren(
      createField('Procurar', createSearch(values.query, onFilter)),
      ...createChoices(values, onFilter),
      reset,
    );
  };
  build(filters);
  keepTyping(bar);
  return bar;
};
