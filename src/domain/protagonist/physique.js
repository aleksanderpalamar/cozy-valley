export const Physique = Object.freeze({
  TYPE_A: 'type-a',
  TYPE_B: 'type-b',
});

export const PHYSIQUES = Object.freeze(Object.values(Physique));

export const DEFAULT_PHYSIQUE = Physique.TYPE_A;

export const isPhysique = (physique) => PHYSIQUES.includes(physique);
