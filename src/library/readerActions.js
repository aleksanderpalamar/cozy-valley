export const ReaderPage = Object.freeze({
  SHELF: 'shelf',
  BOOK: 'book',
  READING: 'reading',
  LEARNED: 'learned',
  NOTEBOOK: 'notebook',
});

export const ReaderAction = Object.freeze({
  OPEN_SHELF: 'open-shelf',
  OPEN_CATALOG: 'open-catalog',
  OPEN_NOTEBOOK: 'open-notebook',
  OPEN_BOOK: 'open-book',
  OPEN_CHAPTER: 'open-chapter',
  TURN: 'turn',
  FINISH: 'finish',
  ANSWER: 'answer',
  EXPLAIN: 'explain',
  CLOSE: 'close',
});

export const createChoice = (label, type, details = {}, looks = {}) => ({
  label,
  action: Object.freeze({ type, ...details }),
  ...looks,
});
