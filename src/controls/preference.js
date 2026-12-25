export const createPreference = (openStorage, { key, values, fallback }) => ({
  read() {
    try {
      const value = openStorage().getItem(key);
      return values.includes(value) ? value : fallback;
    } catch {
      return fallback;
    }
  },
  write(value) {
    try {
      openStorage().setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
});
