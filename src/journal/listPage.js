import { CASES } from '../domain/lore/inquiries/cases.js';
import { NoteKind } from '../domain/journal/noteText.js';
import { RefKind } from '../domain/journal/references.js';
import { EVIDENCE } from '../domain/lore/inquiries/evidence.js';
import { REGIONS } from '../domain/regions.js';
import { describeReference } from './describeReference.js';
import { isFinished, isReadyToConclude, isSolved, isStarted } from '../domain/inquiry/inquiry.js';
import { CATEGORY_NAMES, listEntries } from './entries.js';
import { applyFilters, isFiltering, listFilterChoices } from './filters.js';
import { JournalAction, JournalPage, JournalSection, SECTION_NAMES, openPage, option } from './journalPages.js';
import { listQuests } from './questPage.js';

export const NOTE_KIND_NAMES = Object.freeze({
  [NoteKind.OBSERVED]: 'O que observei',
  [NoteKind.HYPOTHESIS]: 'O que eu acho',
});

const EMPTY_TEXTS = Object.freeze({
  [JournalSection.QUESTS]: 'Nenhuma missão por enquanto. Quem tem um balão com “!” no vale está precisando de ajuda.',
  [JournalSection.CASES]: 'Nada para investigar ainda. Não há pressa: o vale costuma chamar a atenção de quem anda devagar.',
  [JournalSection.CLUES]: 'As pistas que você encontrar pelo caminho ficam guardadas aqui.',
  [JournalSection.ACCOUNTS]: 'Converse com os moradores em “Conversar”. O que contarem fica guardado aqui.',
  [JournalSection.KNOWLEDGE]: 'Os capítulos que você terminar na biblioteca ficam guardados aqui.',
  [JournalSection.SEA_LIFE]: 'Os bichos e as plantas que você observar no mar ficam guardados aqui. Ninguém precisa ser levado.',
  [JournalSection.NOTES]: 'Este espaço é seu. Escreva o que viu, o que ouviu ou o que imagina.',
});
const INTRODUCTIONS = Object.freeze({
  [JournalSection.QUESTS]: 'O que você combinou com os moradores. Nenhuma missão tem prazo.',
  [JournalSection.CASES]: 'Investigar é opcional. As perguntas esperam o tempo que for preciso.',
  [JournalSection.CLUES]: 'O que você viu com os próprios olhos e os registros que encontrou.',
  [JournalSection.ACCOUNTS]: 'O que contaram para você. Um relato pode ser sincero e, mesmo assim, incompleto.',
  [JournalSection.KNOWLEDGE]: 'O que você leu. Um livro ajuda a olhar, mas não responde por você.',
  [JournalSection.SEA_LIFE]: 'Quem você já observou no mar da Maré Mansa. Há bichos que só aparecem de noite ou lá no fundo.',
  [JournalSection.NOTES]: 'Só você escreve aqui. O diário não confere o que é hipótese.',
});
const NO_MATCH = 'Nada com esses filtros. Tente outra palavra ou limpe a busca.';

const describeProgress = (state, caseId) => {
  if (isFinished(state, caseId)) return 'Concluída';
  if (isReadyToConclude(state, caseId)) return 'Tudo respondido: falta contar a alguém';
  const puzzleIds = Object.keys(CASES[caseId].puzzles);
  const solved = puzzleIds.filter((puzzleId) => isSolved(state, puzzleId)).length;
  return `${CASES[caseId].level} · ${solved} de ${puzzleIds.length} perguntas respondidas`;
};

const listCases = (state) =>
  Object.keys(CASES)
    .filter((caseId) => isStarted(state, caseId))
    .map((caseId) => ({
      title: CASES[caseId].title,
      text: CASES[caseId].goal,
      context: describeProgress(state, caseId),
      caseId,
      regionId: null,
      category: null,
      frame: { page: JournalPage.CASE, caseId },
      group: isFinished(state, caseId) ? 'Concluídas' : 'Em aberto',
    }));

const listNoteRegions = (refs) =>
  refs.flatMap(({ kind, id }) => {
    if (kind === RefKind.REGION) return [id];
    return kind === RefKind.EVIDENCE && EVIDENCE[id].regionId !== null ? [EVIDENCE[id].regionId] : [];
  });

const listNotes = (state) =>
  state.journal.notes.map(({ noteId, title, text, kind, caseId, refs }) => ({
    title: title || 'Sem título',
    text: [text, ...refs.map((reference) => describeReference(state, reference).label)].join(' '),
    context: `${NOTE_KIND_NAMES[kind]}${caseId ? ` · ${CASES[caseId].title}` : ''}`,
    caseId,
    regionIds: listNoteRegions(refs),
    category: kind,
    frame: { page: JournalPage.NOTE, noteId },
  }));

const LISTS = Object.freeze({
  [JournalSection.QUESTS]: listQuests,
  [JournalSection.CASES]: listCases,
  [JournalSection.NOTES]: listNotes,
});
const UNFILTERED = Object.freeze([JournalSection.QUESTS, JournalSection.CASES]);

const listSectionEntries = (state, section) =>
  LISTS[section]?.(state) ??
  listEntries(state)
    .filter((entry) => entry.section === section)
    .map((entry) => ({ ...entry, frame: { page: JournalPage.ENTRY, entryId: entry.entryId } }));

const nameChoices = (ids, nameOf) => ids.map((id) => ({ id, name: nameOf(id) }));

const describeChoices = (entries) => {
  const { caseId, regionId, category } = listFilterChoices(entries);
  return {
    caseId: nameChoices(caseId, (id) => CASES[id].title),
    regionId: nameChoices(regionId, (id) => REGIONS[id].name),
    category: nameChoices(category, (id) => CATEGORY_NAMES[id] ?? NOTE_KIND_NAMES[id]),
  };
};

const toOption = ({ title, context, category, sketches, isStack, frame, group }) =>
  openPage(title, frame, {
    section: group,
    detail: CATEGORY_NAMES[category] ? `${CATEGORY_NAMES[category]} · ${context}` : context,
    sketches,
    isStack,
  });

const describeText = (section, entries, found) => {
  if (entries.length === 0) return EMPTY_TEXTS[section];
  return found.length === 0 ? NO_MATCH : INTRODUCTIONS[section];
};

export const describeList = (state, { section, filters }) => {
  const entries = listSectionEntries(state, section);
  const found = applyFilters(entries, filters);
  const write = section === JournalSection.NOTES ? [option('Nova anotação', JournalAction.WRITE, { draft: {} })] : [];
  const isFilterable = !UNFILTERED.includes(section) && (entries.length > 0 || isFiltering(filters));
  return {
    title: SECTION_NAMES[section],
    text: describeText(section, entries, found),
    options: [...write, ...found.map(toOption)],
    filters: isFilterable ? { ...filters, choices: describeChoices(entries) } : null,
  };
};
