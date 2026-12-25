import {
  Agreement,
  PronounKind,
  checkCustomPronouns,
  createPronouns,
  isAgreement,
  isPronounKind,
} from '../domain/protagonist/pronouns.js';

const BLANK = Object.freeze({ subject: '', possessive: '', agreement: Agreement.NEUTRAL });

const startFrom = ({ subject, possessive, agreement }) => ({ subject, possessive, agreement });

export const createPronounDraft = (initial) => {
  let { kind } = initial;
  let spelled = kind === PronounKind.CUSTOM ? startFrom(initial) : BLANK;

  const check = () =>
    kind === PronounKind.CUSTOM
      ? checkCustomPronouns(spelled)
      : { ok: true, pronouns: createPronouns(kind) };

  return {
    get kind() {
      return kind;
    },
    get spelled() {
      return spelled;
    },
    get problem() {
      return check().problem ?? null;
    },
    get pronouns() {
      return check().pronouns ?? null;
    },
    choose(option) {
      if (isPronounKind(option)) kind = option;
    },
    spell({ subject = spelled.subject, possessive = spelled.possessive, agreement = null }) {
      spelled = {
        subject,
        possessive,
        agreement: isAgreement(agreement) ? agreement : spelled.agreement,
      };
    },
  };
};
