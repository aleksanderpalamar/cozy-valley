export const PronounKind = Object.freeze({
  HE: 'he',
  SHE: 'she',
  THEY: 'they',
  CUSTOM: 'custom',
  UNDISCLOSED: 'undisclosed',
});

export const Agreement = Object.freeze({
  FEMININE: 'feminine',
  MASCULINE: 'masculine',
  NEUTRAL: 'neutral',
});

export const PronounProblem = Object.freeze({
  EMPTY: 'empty',
  TOO_LONG: 'too-long',
  SYMBOLS: 'symbols',
});

export const PRONOUN_KINDS = Object.freeze(Object.values(PronounKind));
export const AGREEMENTS = Object.freeze(Object.values(Agreement));
export const DEFAULT_PRONOUN_KIND = PronounKind.UNDISCLOSED;
export const MAX_PRONOUN_LENGTH = 10;

const words = (subject, possessive, agreement) =>
  Object.freeze({ subject, possessive, agreement });

const WORDS = Object.freeze({
  [PronounKind.HE]: words('ele', 'dele', Agreement.MASCULINE),
  [PronounKind.SHE]: words('ela', 'dela', Agreement.FEMININE),
  [PronounKind.THEY]: words('elu', 'delu', Agreement.NEUTRAL),
});

const LETTERS = /^[\p{L}\p{M}]+$/u;

const findWordProblem = (word) => {
  if (word === '') return PronounProblem.EMPTY;
  if (!LETTERS.test(word)) return PronounProblem.SYMBOLS;
  return [...word].length > MAX_PRONOUN_LENGTH ? PronounProblem.TOO_LONG : null;
};

const tidy = (word) =>
  typeof word === 'string' ? word.normalize('NFC').trim().toLocaleLowerCase('pt-BR') : '';

export const isPronounKind = (kind) => PRONOUN_KINDS.includes(kind);

export const isAgreement = (agreement) => AGREEMENTS.includes(agreement);

export const createPronouns = (kind = DEFAULT_PRONOUN_KIND) => ({ kind });

export const checkCustomPronouns = ({ agreement, ...spelled }) => {
  const subject = tidy(spelled.subject);
  const possessive = tidy(spelled.possessive);
  const problem = findWordProblem(subject) ?? findWordProblem(possessive);
  if (problem !== null) return { ok: false, problem };
  if (!isAgreement(agreement)) return { ok: false, problem: PronounProblem.SYMBOLS };
  return { ok: true, pronouns: { kind: PronounKind.CUSTOM, subject, possessive, agreement } };
};

const CUSTOM_FIELDS = Object.freeze(['kind', 'subject', 'possessive', 'agreement']);

const isCustom = (pronouns) => {
  const checked = checkCustomPronouns(pronouns);
  return (
    checked.ok &&
    Object.keys(pronouns).length === CUSTOM_FIELDS.length &&
    CUSTOM_FIELDS.every((field) => checked.pronouns[field] === pronouns[field])
  );
};

export const isPronouns = (pronouns) => {
  if (!isPronounKind(pronouns?.kind)) return false;
  return pronouns.kind === PronounKind.CUSTOM
    ? isCustom(pronouns)
    : Object.keys(pronouns).length === 1;
};

export const isDisclosed = ({ kind }) => kind !== PronounKind.UNDISCLOSED;

export const wordsOf = (pronouns) =>
  pronouns.kind === PronounKind.CUSTOM ? pronouns : (WORDS[pronouns.kind] ?? null);

export const describePronouns = (pronouns) => {
  const known = wordsOf(pronouns);
  return known === null ? '' : `${known.subject}/${known.possessive}`;
};
