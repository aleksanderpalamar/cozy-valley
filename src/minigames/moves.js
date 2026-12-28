export const MoveKind = Object.freeze({
  PLACE: 'place',
  ADD: 'add',
  CLEAR: 'clear',
  EMPTY: 'empty',
  CHANGE_VASE: 'change-vase',
});

export const createTool = (label, kind, { pieceId = null, ...looks } = {}) => ({
  label,
  pieceId,
  move: Object.freeze({ kind, pieceId }),
  ...looks,
});

export const count = (quantity, one, many) => `${quantity} ${quantity === 1 ? one : many}`;

export const REVIEW_DONE = Object.freeze({ isRight: true, text: '' });

export const askAgain = (text) => ({ isRight: false, text });
