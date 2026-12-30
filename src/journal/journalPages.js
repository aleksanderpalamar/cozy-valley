export const JournalSection = Object.freeze({
  QUESTS: 'quests',
  CASES: 'cases',
  CLUES: 'clues',
  ACCOUNTS: 'accounts',
  KNOWLEDGE: 'knowledge',
  SEA_LIFE: 'sea-life',
  NOTES: 'notes',
});

export const SECTION_NAMES = Object.freeze({
  [JournalSection.QUESTS]: 'Missões',
  [JournalSection.CASES]: 'Investigações',
  [JournalSection.CLUES]: 'Pistas descobertas',
  [JournalSection.ACCOUNTS]: 'Relatos dos moradores',
  [JournalSection.KNOWLEDGE]: 'Conhecimentos da biblioteca',
  [JournalSection.SEA_LIFE]: 'Vida no mar',
  [JournalSection.NOTES]: 'Anotações pessoais',
});

export const JournalPage = Object.freeze({
  LIST: 'list',
  QUEST: 'quest',
  CASE: 'case',
  ENTRY: 'entry',
  PUZZLE: 'puzzle',
  NOTE: 'note',
  EDIT: 'edit',
  REMOVE: 'remove',
});

export const JournalAction = Object.freeze({
  OPEN: 'open',
  WRITE: 'write',
  PRESS: 'press',
  CHECK: 'check',
  CLEAR: 'clear',
  HINT: 'hint',
  LEAD: 'lead',
  MOVE: 'move',
  REMOVE: 'remove',
  BACK: 'back',
});

export const BlockKind = Object.freeze({
  TEXT: 'text',
  CARD: 'card',
  HINT: 'hint',
  ANSWER: 'answer',
  SOLVED: 'solved',
});

export const option = (label, type, details = {}) => {
  const { section = null, detail, sketches, isStack, mark, isChosen, ...action } = details;
  return { label, section, detail, sketches, isStack, mark, isChosen, action: { type, ...action } };
};

export const openPage = (label, frame, details) => option(label, JournalAction.OPEN, { frame, ...details });

export const goBack = (label = 'Voltar') => option(label, JournalAction.BACK);
