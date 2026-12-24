const CACHE_PREFIX = 'cozy-valley-cache-';

export const createPrecache = ({ caches, build, scope }) => {
  const name = `${CACHE_PREFIX}${build.version}`;
  const urlOf = ({ path }) => new URL(path, scope).href;
  const requests = () =>
    build.files.map(
      (file) => new Request(urlOf(file), { cache: 'reload', integrity: file.integrity }),
    );

  const isComplete = async () => {
    if (!(await caches.has(name))) return false;
    const cache = await caches.open(name);
    const stored = await Promise.all(build.files.map((file) => cache.match(urlOf(file))));
    return stored.every(Boolean);
  };

  return {
    urls: Object.freeze(build.files.map(urlOf)),
    isComplete,
    async install() {
      const isAlreadyStored = await caches.has(name);
      try {
        const cache = await caches.open(name);
        await cache.addAll(requests());
        return true;
      } catch {
        if (!isAlreadyStored) await caches.delete(name);
        return false;
      }
    },
    async match(url) {
      if (!(await caches.has(name))) return undefined;
      const cache = await caches.open(name);
      return cache.match(url, { ignoreVary: true });
    },
    async removeObsolete() {
      if (!(await isComplete())) return;
      const names = await caches.keys();
      const obsolete = names.filter(
        (candidate) => candidate.startsWith(CACHE_PREFIX) && candidate !== name,
      );
      await Promise.all(obsolete.map((candidate) => caches.delete(candidate)));
    },
  };
};
