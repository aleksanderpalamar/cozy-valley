export const page = (text, { scene = null, valley = null, life = null, question = null } = {}) =>
  Object.freeze({ text, scene, valley, life, question });

export const question = (prompt, answers, correct, explanation) =>
  Object.freeze({
    prompt,
    answers: Object.freeze(answers.map(String)),
    correct: String(correct),
    explanation,
  });

export const chapterText = (title, ...pages) =>
  Object.freeze({ title, pages: Object.freeze(pages) });

export const bookText = ({ title, description, chapters }) =>
  Object.freeze({ title, description, chapters: Object.freeze(chapters) });
