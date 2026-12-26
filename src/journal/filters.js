const ACCENTS = /[\u0300-\u036f]/g;

export const NO_FILTERS = Object.freeze({ query: '', caseId: null, regionId: null, category: null });

const simplify = (text) => text.normalize('NFD').replace(ACCENTS, '').toLocaleLowerCase('pt-BR').trim();

const isAllowed = (chosen, value) => chosen === null || chosen === value;

const isInRegion = ({ regionId, regionIds = [regionId] }, chosen) => chosen === null || regionIds.includes(chosen);

export const applyFilters = (entries, { query, caseId, regionId, category }) => {
  const words = simplify(query).split(/\s+/).filter(Boolean);
  return entries.filter((entry) => {
    const text = simplify([entry.title, entry.text, entry.context ?? ''].join(' '));
    return (
      isAllowed(caseId, entry.caseId) &&
      isAllowed(category, entry.category) &&
      isInRegion(entry, regionId) &&
      words.every((word) => text.includes(word))
    );
  });
};

export const isFiltering = (filters) =>
  Object.entries(NO_FILTERS).some(([name, value]) => filters[name] !== value);

const collect = (values) => [...new Set(values)].filter((value) => value !== null);

export const listFilterChoices = (entries) => ({
  caseId: collect(entries.map((entry) => entry.caseId)),
  regionId: collect(entries.flatMap(({ regionId, regionIds = [regionId] }) => regionIds)),
  category: collect(entries.map((entry) => entry.category)),
});
