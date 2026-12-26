import { BOOK_TEXTS, chapterTextOf } from './bookCatalog.js';
import { ReaderAction, ReaderPage, createChoice } from './readerActions.js';

export const OptionRole = Object.freeze({ ANSWER: 'answer', MOVE: 'move' });

const RIGHT = 'Isso!';
const NOT_YET = 'Ainda não é essa. Tente outra, veja a explicação ou siga a leitura: tudo bem.';

const listAnswers = (question) => [
  ...question.answers.map((answer) =>
    createChoice(answer, ReaderAction.ANSWER, { answer }, { role: OptionRole.ANSWER }),
  ),
  createChoice('Ver a explicação', ReaderAction.EXPLAIN, {}, { role: OptionRole.ANSWER }),
];

const listMoves = (bookId, page, pageCount) => {
  const looks = { role: OptionRole.MOVE };
  const isLast = page === pageCount - 1;
  return [
    ...(page > 0 ? [createChoice('Página anterior', ReaderAction.TURN, { step: -1 }, looks)] : []),
    isLast
      ? createChoice('Concluir capítulo', ReaderAction.FINISH, {}, looks)
      : createChoice('Próxima página', ReaderAction.TURN, { step: 1 }, looks),
    createChoice('Sumário', ReaderAction.OPEN_BOOK, { bookId }, looks),
  ];
};

export const answerQuestion = ({ correct, explanation }, answer) =>
  answer === correct ? `${RIGHT} ${explanation}` : NOT_YET;

const findForward = (options) =>
  options.findIndex(
    ({ action }) =>
      action.type === ReaderAction.FINISH ||
      (action.type === ReaderAction.TURN && action.step > 0),
  );

export const describePage = ({ bookId, chapterId, page }) => {
  const { title, pages } = chapterTextOf(bookId, chapterId);
  const { text, scene, valley, life, question } = pages[page];
  const options = [
    ...(question === null ? [] : listAnswers(question)),
    ...listMoves(bookId, page, pages.length),
  ];
  return {
    page: ReaderPage.READING,
    title,
    subtitle: BOOK_TEXTS[bookId].title,
    bookId,
    chapterId,
    number: page + 1,
    total: pages.length,
    text,
    scene,
    valley,
    life,
    question,
    feedback: null,
    options,
    selected: findForward(options),
  };
};
