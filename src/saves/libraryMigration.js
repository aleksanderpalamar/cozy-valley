const LESSONS_BEFORE_THE_LIBRARY = Object.freeze([
  'fishing-basics',
  'building-basics',
  'simple-structures',
  'storage',
  'rural-buildings',
]);

export const addLibrary = (data) => ({
  ...data,
  library: { books: {}, lessons: [...LESSONS_BEFORE_THE_LIBRARY], lastBookId: null },
});
