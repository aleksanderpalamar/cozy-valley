import { describeCase } from './casePage.js';
import { describeEditor } from './editPage.js';
import { describeEntry, describeNote, describeRemoval } from './entryPage.js';
import { JournalPage } from './journalPages.js';
import { describeList } from './listPage.js';
import { describePuzzle } from './puzzlePage.js';
import { describeQuest } from './questPage.js';

const PAGES = Object.freeze({
  [JournalPage.LIST]: describeList,
  [JournalPage.QUEST]: describeQuest,
  [JournalPage.CASE]: describeCase,
  [JournalPage.ENTRY]: describeEntry,
  [JournalPage.PUZZLE]: describePuzzle,
  [JournalPage.NOTE]: describeNote,
  [JournalPage.REMOVE]: describeRemoval,
  [JournalPage.EDIT]: describeEditor,
});

export const describeFrame = (state, frame, section) => {
  const { page, selected, message, isError } = frame;
  const content = PAGES[page](state, frame);
  return {
    blocks: [],
    filters: null,
    form: null,
    ...content,
    page,
    section,
    message,
    isError,
    selected: Math.min(selected, Math.max(0, content.options.length - 1)),
  };
};
