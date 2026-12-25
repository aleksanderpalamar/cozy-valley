export const Gender = Object.freeze({
  MAN: 'man',
  WOMAN: 'woman',
  NON_BINARY: 'non-binary',
  UNDISCLOSED: 'undisclosed',
});

export const GENDERS = Object.freeze(Object.values(Gender));

export const DEFAULT_GENDER = Gender.UNDISCLOSED;

export const isGender = (gender) => GENDERS.includes(gender);
