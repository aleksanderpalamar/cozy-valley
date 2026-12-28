const OLD_PHYSIQUES = Object.freeze({ feminine: 'type-a', masculine: 'type-b' });
const CONFIDENCES_SINCE = 13;

const withOldLook = ({ facialHair: _, facialHairColor: __, neckwear: ___, accessoryColor, ...look }) => ({
  ...look,
  scarf: accessoryColor,
});

const withOldIdentity = ({ physique, look, ...protagonist }) => ({
  ...protagonist,
  physique: OLD_PHYSIQUES[physique],
  gender: 'undisclosed',
  look: withOldLook(look),
});

export const withOldCharacter = (data, version) => {
  const protagonist = withOldIdentity(data.protagonist);
  return version < CONFIDENCES_SINCE
    ? { ...data, protagonist }
    : { ...data, protagonist: { ...protagonist, pronouns: { kind: 'undisclosed' } }, confidences: {} };
};
