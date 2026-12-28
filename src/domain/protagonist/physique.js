export const Physique = Object.freeze({
  FEMININE: 'feminine',
  MASCULINE: 'masculine',
});

export const PHYSIQUES = Object.freeze(Object.values(Physique));

export const DEFAULT_PHYSIQUE = Physique.FEMININE;

export const isPhysique = (physique) => PHYSIQUES.includes(physique);
