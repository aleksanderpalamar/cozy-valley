import { finishChapter, openChapter, turnPage } from '../domain/library/reading.js';
import { describeBook, describeLearned } from './bookView.js';
import { describeFailure } from './lessonGuide.js';
import { answerQuestion, describePage } from './chapterPage.js';
import { ReaderAction, ReaderPage } from './readerActions.js';
import { CATALOG, describeNotebook, describeShelf } from './shelfView.js';

const CLOSED = null;

export const createReadingSession = ({ store, render, resizeText = () => {} }) => {
  let view = CLOSED;
  let place = CATALOG;

  const show = (next) => {
    view = next === CLOSED ? CLOSED : { selected: 0, held: null, isError: false, ...next };
    render(view);
  };

  const showShelf = (nextPlace = place) => {
    place = nextPlace;
    show(describeShelf(store.state, place));
  };

  const refuse = (problem, selected) =>
    show({ ...view, selected, text: describeFailure(store.state, problem), isError: true });

  const read = ({ bookId, chapterId }, selected) => {
    const result = openChapter(store.state, bookId, chapterId);
    if (!result.ok) return refuse(result, selected);
    store.update(result.state);
    return show(describePage({ bookId, chapterId, page: result.page }));
  };

  const turn = (step) => {
    if (view?.page !== ReaderPage.READING) return;
    const { bookId, chapterId, number } = view;
    const result = turnPage(store.state, { bookId, chapterId, page: number - 1 + step });
    if (!result.ok) return;
    store.update(result.state);
    show(describePage({ bookId, chapterId, page: result.page }));
  };

  const finish = () => {
    const { bookId, chapterId } = view;
    const result = finishChapter(store.state, { bookId, chapterId });
    if (!result.ok) return;
    store.update(result.state);
    show(describeLearned(store.state, { bookId, chapterId, ...result }));
  };

  const perform = (action, selected) => {
    switch (action?.type) {
      case ReaderAction.OPEN_SHELF:
        return showShelf();
      case ReaderAction.OPEN_CATALOG:
        return showShelf(CATALOG);
      case ReaderAction.OPEN_NOTEBOOK:
        return show(describeNotebook(store.state));
      case ReaderAction.OPEN_BOOK:
        return show(describeBook(store.state, action.bookId));
      case ReaderAction.OPEN_CHAPTER:
        return read(action, selected);
      case ReaderAction.TURN:
        return turn(action.step);
      case ReaderAction.FINISH:
        return finish();
      case ReaderAction.ANSWER:
        return show({ ...view, selected, feedback: answerQuestion(view.question, action.answer) });
      case ReaderAction.EXPLAIN:
        return show({ ...view, selected, feedback: view.question.explanation });
      case ReaderAction.CLOSE:
        return show(CLOSED);
      default:
        return show({ ...view, selected });
    }
  };

  const choose = (index) => {
    const option = view?.options[index];
    if (option !== undefined) perform(option.action, index);
  };

  return {
    isOpen: () => view !== CLOSED,
    open: showShelf,
    close() {
      if (view !== CLOSED) show(CLOSED);
    },
    choose,
    confirm: () => choose(view?.selected),
    navigate(step) {
      if (view === CLOSED) return;
      const { length } = view.options;
      show({ ...view, selected: (view.selected + step + length) % length });
    },
    turn,
    nextPage: resizeText,
  };
};
