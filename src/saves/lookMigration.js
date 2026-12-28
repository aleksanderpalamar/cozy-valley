const PHYSIQUES = Object.freeze({ 'type-a': 'feminine', 'type-b': 'masculine' });
const LEAF = 'leaf';

const renewLook = ({ scarf, headwear, ...look }) => ({
  ...look,
  facialHair: 'none',
  facialHairColor: look.hairColor,
  headwear: headwear === LEAF ? 'none' : headwear,
  neckwear: 'scarf',
  accessoryColor: scarf,
});

const renewProtagonist = ({ gender: _, pronouns: __, physique, look, ...kept }) => ({
  ...kept,
  physique: PHYSIQUES[physique] ?? null,
  look: renewLook(look ?? {}),
});

export const redressProtagonist = ({ confidences: _, protagonist, ...data }) => ({
  ...data,
  protagonist: renewProtagonist(protagonist ?? {}),
});
