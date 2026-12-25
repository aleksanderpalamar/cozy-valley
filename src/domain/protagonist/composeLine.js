import { AGREEMENTS } from './pronouns.js';

const MARK = /\{([^{}]*)\}/g;
const LEAF_PREFIX = 'folhinha?';

const capitalize = (word) => word.charAt(0).toLocaleUpperCase('pt-BR') + word.slice(1);

const WORD_MARKS = Object.freeze({
  nome: ({ name }) => name,
  ela: ({ subject }) => subject,
  Ela: ({ subject }) => capitalize(subject),
  dela: ({ possessive }) => possessive,
});

const composeMark = (mark, content, voice) => {
  if (Object.hasOwn(WORD_MARKS, content)) return WORD_MARKS[content](voice);
  if (content.startsWith(LEAF_PREFIX)) {
    const [withLeaf, withoutLeaf = ''] = content.slice(LEAF_PREFIX.length).split('|');
    return voice.hasLeaf ? withLeaf : withoutLeaf;
  }
  return content.split('|')[AGREEMENTS.indexOf(voice.agreement)] ?? mark;
};

export const composeLine = (text, voice) =>
  text.replace(MARK, (mark, content) => composeMark(mark, content, voice));
