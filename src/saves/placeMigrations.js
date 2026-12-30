export const addFestivals = (data) => ({ ...data, festivals: { editions: {}, draft: null } });

export const addDining = (data) => ({ ...data, dining: { order: null } });

export const addLighthouse = (data) => ({ ...data, lighthouse: { repaired: [] } });

export const addCooking = (data) => ({ ...data, cooking: { dishes: 0 } });

export const addSea = (data) => ({
  ...data,
  sea: { isAboard: false, boat: null, source: 'breath', breath: 1, tank: 1, sightings: [] },
});

export const addDrops = (data) => ({ ...data, drops: [] });

export const openNewPlaces = (data) => data;

export const markPrologueDone = (data) => ({ ...data, prologue: 'done' });
