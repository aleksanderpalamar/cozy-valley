export const SCOPE = 'https://cozy.test/';

export const createServer = (contents) => {
  const server = { contents: { ...contents }, isOnline: true, requests: [] };
  server.fetch = async ({ url, integrity }) => {
    server.requests.push(url);
    const path = url.slice(SCOPE.length);
    if (!server.isOnline || !(path in server.contents)) throw new TypeError('Failed to fetch');
    const body = server.contents[path];
    if (integrity && integrity !== `sha256-${body}`) throw new TypeError('integrity');
    return { url, body };
  };
  return server;
};

export const createFakeCaches = (server) => {
  const stores = new Map();
  const createCache = () => {
    const entries = new Map();
    return {
      entries,
      match: async (url) => entries.get(url),
      async addAll(requests) {
        const responses = await Promise.all(requests.map(server.fetch));
        responses.forEach((response) => entries.set(response.url, response));
      },
    };
  };
  return {
    stores,
    has: async (name) => stores.has(name),
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
    async open(name) {
      if (!stores.has(name)) stores.set(name, createCache());
      return stores.get(name);
    },
  };
};

export const createBuild = (version, contents) => ({
  version,
  files: Object.entries(contents).map(([path, body]) => ({ path, integrity: `sha256-${body}` })),
});
