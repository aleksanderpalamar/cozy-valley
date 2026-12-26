import { OptionRole } from '../library/chapterPage.js';
import { ReaderPage } from '../library/readerActions.js';
import { createCover, createDishArt, createScene } from './artCanvas.js';
import { createElement } from './elements.js';
import { createRecoveryBars } from './recoveryBars.js';
import { createOptionButton, createOptionList } from './optionList.js';

const NOTE_TITLES = Object.freeze({ valley: 'No vale', life: 'Na vida real' });

const createText = ({ text, isError = false }) => {
  const paragraph = createElement('p', 'reader-text', text);
  paragraph.dataset.error = String(isError);
  paragraph.setAttribute('aria-live', 'polite');
  return paragraph;
};

const createNote = (kind, text) => {
  const note = createElement('aside', 'reader-note');
  note.dataset.kind = kind;
  note.append(createElement('h3', 'reader-note-title', NOTE_TITLES[kind]), createElement('p', '', text));
  return note;
};

const createButtons = (className, { options, selected }, role, choose) => {
  const group = createElement('div', className);
  options.forEach((option, index) => {
    if (option.role !== role) return;
    group.append(createOptionButton(option, index === selected, () => choose(index)));
  });
  return group;
};

const createQuestion = (view, choose) => {
  const box = createElement('section', 'reader-question');
  box.append(
    createElement('h3', 'reader-note-title', 'Quer pensar junto? (opcional)'),
    createElement('p', '', view.question.prompt),
    createButtons('reader-answers', view, OptionRole.ANSWER, choose),
  );
  if (view.feedback === null) return box;
  const feedback = createElement('p', 'reader-feedback', view.feedback);
  feedback.setAttribute('role', 'status');
  box.append(feedback);
  return box;
};

const createPageBody = (view, choose) => [
  ...(view.scene === null ? [] : [createScene(view.scene)]),
  createText(view),
  ...(view.valley === null ? [] : [createNote('valley', view.valley)]),
  ...(view.life === null ? [] : [createNote('life', view.life)]),
  ...(view.question === null ? [] : [createQuestion(view, choose)]),
];

const createIntroduction = (view) => {
  const introduction = createElement('div', 'reader-introduction');
  if (view.bookId !== undefined) introduction.append(createCover(view.bookId));
  if (view.dishId !== undefined) introduction.append(createDishArt(view.dishId));
  introduction.append(createText(view));
  return introduction;
};

export const createReaderBody = (view, choose) =>
  view.page === ReaderPage.READING
    ? createPageBody(view, choose)
    : [
        createIntroduction(view),
        ...(view.recovery === undefined ? [] : [createRecoveryBars(view.recovery)]),
        createOptionList(view, choose),
      ];

export const createReaderMoves = (view, choose) =>
  view.page === ReaderPage.READING
    ? [createButtons('reader-moves', view, OptionRole.MOVE, choose)]
    : [];
