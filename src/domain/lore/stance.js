export const Stance = Object.freeze({
  WITNESS: 'witness',
  BELIEVES: 'believes',
  DOUBTS: 'doubts',
});

const entry = (stance, pages, isVolunteered) =>
  Object.freeze({
    stance,
    isVolunteered,
    pages: Object.freeze(pages.map((page) => (typeof page === 'string' ? { text: page } : page))),
  });

export const knows = (stance, ...pages) => entry(stance, pages, false);

export const volunteers = (stance, ...pages) => entry(stance, pages, true);
