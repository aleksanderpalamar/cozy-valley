export const installApp = () => {
  const { matchMedia } = window;
  window.matchMedia = (query) =>
    query.includes('standalone') ? Object.assign(new EventTarget(), { matches: true }) : matchMedia.call(window, query);
};

export const replacePushService = (subscription) => {
  const name = 'fake-push';
  const read = () => {
    const key = localStorage.getItem(name);
    if (key === null) return null;
    const applicationServerKey = Uint8Array.from(atob(key), (letter) => letter.charCodeAt(0)).buffer;
    return {
      endpoint: subscription.endpoint,
      options: { applicationServerKey },
      toJSON: () => ({ ...subscription, expirationTime: null }),
      unsubscribe: async () => localStorage.removeItem(name),
    };
  };
  PushManager.prototype.getSubscription = async () => read();
  PushManager.prototype.subscribe = async ({ applicationServerKey }) => {
    localStorage.setItem(name, applicationServerKey.replaceAll('-', '+').replaceAll('_', '/'));
    return read();
  };
};

export const asScript = (action, ...options) => `(${action})(...${JSON.stringify(options)});`;
