export const NOTE_LIMITS = Object.freeze({ notes: 80, title: 60, text: 1200, refs: 12 });

export const NoteKind = Object.freeze({ OBSERVED: 'observed', HYPOTHESIS: 'hypothesis' });

const LINE_BREAKS = /\r\n?|[\u2028\u2029]/g;
const HIDDEN_CHARACTERS = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;

const limit = (text, length) => [...text].slice(0, length).join('');

export const cleanText = (value, length) => {
  if (typeof value !== 'string') return '';
  const plain = value.replace(LINE_BREAKS, '\n').replace(HIDDEN_CHARACTERS, '');
  return limit(plain.trim(), length).trim();
};

export const cleanLine = (value, length) =>
  cleanText(typeof value === 'string' ? value.replace(/\s+/g, ' ') : value, length);
