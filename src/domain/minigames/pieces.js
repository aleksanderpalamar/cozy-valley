const nextEmpty = (filled, from) => {
  const { length } = filled;
  const steps = Array.from({ length }, (_, step) => (from + step + 1) % length);
  return steps.find((index) => filled[index] === null) ?? from;
};

export const createPieces = (length) => ({ filled: Array(length).fill(null), cursor: 0 });

export const placePiece = (play, piece) => {
  const filled = play.filled.with(play.cursor, piece);
  return { ...play, filled, cursor: nextEmpty(filled, play.cursor) };
};

export const clearPiece = (play) => ({ ...play, filled: play.filled.with(play.cursor, null) });

export const selectPiece = (play, index) => (index in play.filled ? { ...play, cursor: index } : play);

export const stepPiece = (play) => selectPiece(play, (play.cursor + 1) % play.filled.length);

export const isFull = ({ filled }) => filled.every((piece) => piece !== null);

export const arePieces = (play, length, catalog) =>
  Array.isArray(play.filled) &&
  play.filled.length === length &&
  play.filled.every((piece) => piece === null || catalog.includes(piece)) &&
  Number.isInteger(play.cursor) &&
  play.cursor in play.filled;
