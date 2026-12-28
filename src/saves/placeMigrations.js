export const addFestivals = (data) => ({ ...data, festivals: { editions: {}, draft: null } });

export const addDining = (data) => ({ ...data, dining: { order: null } });

export const addLighthouse = (data) => ({ ...data, lighthouse: { repaired: [] } });
