export const MAX_NAME_LENGTH = 16;

export const NameProblem = Object.freeze({
  EMPTY: 'empty',
  TOO_LONG: 'too-long',
  SYMBOLS: 'symbols',
});

const ALLOWED = /^[\p{L}\p{N}][\p{L}\p{M}\p{N} '’.-]*$/u;

const refuse = (problem) => ({ ok: false, problem });

export const checkName = (text) => {
  if (typeof text !== 'string') return refuse(NameProblem.EMPTY);
  const name = text.normalize('NFC').replace(/ +/g, ' ').trim();
  if (name === '') return refuse(NameProblem.EMPTY);
  if (!ALLOWED.test(name)) return refuse(NameProblem.SYMBOLS);
  if ([...name].length > MAX_NAME_LENGTH) return refuse(NameProblem.TOO_LONG);
  return { ok: true, name };
};
