import { askHint, attemptPuzzle, findLead, lastAnswerOf } from '../domain/inquiry/casework.js';
import { Mechanic } from '../domain/inquiry/inquiryIds.js';
import { CountStep, MECHANICS, pressPiece } from '../domain/inquiry/mechanics.js';
import { moveNote, removeNote } from '../domain/journal/journal.js';
import { PUZZLES } from '../domain/lore/inquiries/cases.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { describeFrame } from './describeFrame.js';
import { NO_FILTERS } from './filters.js';
import { JournalAction, JournalPage, JournalSection } from './journalPages.js';
import { createNoteDesk } from './noteDesk.js';

const NOTHING_MISSING = 'Você já juntou o que precisa. Agora é olhar as peças com calma.';
const SECTIONS = Object.freeze(Object.values(JournalSection));

const frameOf = (details) => ({ selected: 0, message: null, isError: false, ...details });
const listFrame = (section) => frameOf({ page: JournalPage.LIST, section, filters: NO_FILTERS });

export const createJournalSession = ({ store, render }) => {
  let trail = [];
  let view = null;
  let lastSection = JournalSection.QUESTS;

  const current = () => trail.at(-1) ?? null;

  const show = (nextTrail) => {
    trail = nextTrail;
    view = trail.length === 0 ? null : describeFrame(store.state, current(), trail[0].section);
    render(view);
  };
  const change = (changes) => show(trail.with(-1, { ...current(), message: null, isError: false, ...changes }));
  const push = (frame) => show([...trail, frameOf(frame)]);
  const back = (message = null) => show(trail.slice(0, -1).map((frame, index, all) => (index === all.length - 1 ? { ...frame, message } : frame)));
  const refuse = (reason) => change({ message: FAILURE_MESSAGES[reason], isError: true });

  const desk = createNoteDesk({ store, current, change, push, back, refuse });

  const openSection = (section) => {
    if (!desk.keep()) return;
    lastSection = section;
    show([listFrame(section)]);
  };

  const close = () => {
    if (!current() || !desk.keep()) return;
    show([]);
  };

  const openFrame = (frame) =>
    push(frame.page === JournalPage.PUZZLE ? { ...frame, answer: lastAnswerOf(store.state, frame.puzzleId) } : frame);

  const pressKey = (key, step = 1) => {
    const { puzzleId, answer } = current();
    change({ answer: pressPiece(PUZZLES[puzzleId], answer, key, step) });
  };

  const check = () => {
    const { puzzleId, answer } = current();
    const result = attemptPuzzle(store.state, puzzleId, answer);
    if (!result.ok) return refuse(result.reason);
    store.update(result.state);
    if (!result.isRight) return change({ message: PUZZLES[puzzleId].miss });
    return change({ selected: 0 });
  };

  const hint = () => {
    store.update(askHint(store.state, current().puzzleId));
    change({});
  };

  const remove = (noteId) => {
    store.update(removeNote(store.state, noteId));
    trail = trail.filter((frame) => frame.noteId !== noteId);
    change({ message: 'Anotação apagada.' });
  };

  const perform = (action) => {
    switch (action.type) {
      case JournalAction.OPEN:
        return openFrame(action.frame);
      case JournalAction.WRITE:
        return desk.write(action.draft);
      case JournalAction.PRESS:
        return pressKey(action.key);
      case JournalAction.CHECK:
        return check();
      case JournalAction.CLEAR: {
        const puzzle = PUZZLES[current().puzzleId];
        return change({ answer: MECHANICS[puzzle.mechanic].empty(puzzle) });
      }
      case JournalAction.HINT:
        return hint();
      case JournalAction.LEAD:
        return change({ message: findLead(store.state, current().caseId) ?? NOTHING_MISSING });
      case JournalAction.MOVE:
        store.update(moveNote(store.state, action.noteId, action.step));
        return change({ message: 'Lugar na lista atualizado.' });
      case JournalAction.REMOVE:
        return remove(action.noteId);
      default:
        return back();
    }
  };

  const choose = (index) => {
    const chosen = view?.options[index];
    if (!chosen) return;
    trail = trail.with(-1, { ...current(), selected: index });
    perform(chosen.action);
  };

  const turn = (step) => {
    if (current()?.page !== JournalPage.PUZZLE) return;
    const { action } = view.options[view.selected];
    if (action.type !== JournalAction.PRESS) return;
    const { mechanic } = PUZZLES[current().puzzleId];
    if (mechanic === Mechanic.MATCH) pressKey(action.key, step);
    if (mechanic === Mechanic.COUNT) pressKey(step > 0 ? CountStep.MORE : CountStep.LESS);
  };

  return {
    isOpen: () => current() !== null,
    open: () => show([listFrame(lastSection)]),
    openSection,
    close,
    choose,
    confirm: () => choose(view?.selected),
    turn,
    navigate(step) {
      if (!view || view.options.length === 0) return;
      const { length } = view.options;
      show(trail.with(-1, { ...current(), selected: (view.selected + step + length) % length }));
    },
    nextPage() {
      if (current()?.page !== JournalPage.LIST) return;
      openSection(SECTIONS[(SECTIONS.indexOf(lastSection) + 1) % SECTIONS.length]);
    },
    filter(changes) {
      if (current()?.page === JournalPage.LIST) change({ selected: 0, filters: { ...current().filters, ...changes } });
    },
    draft: desk.draft,
    addReference: desk.addReference,
    dropReference: desk.dropReference,
    saveDraft: desk.save,
    discardDraft: desk.discard,
    keepDraft: desk.keepOpen,
    leave() {
      desk.keepOpen();
      if (current()) show([]);
    },
  };
};
