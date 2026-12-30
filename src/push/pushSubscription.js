const toBase64Url = (buffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

const usesKey = ({ options }, key) => {
  const current = options?.applicationServerKey ?? null;
  return current !== null && toBase64Url(current) === key;
};

export const subscribeWith = (pushManager, key) =>
  pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });

export const ensureSubscription = async (pushManager, key) => {
  const current = await pushManager.getSubscription();
  if (current !== null && usesKey(current, key)) return current;
  await current?.unsubscribe();
  return subscribeWith(pushManager, key);
};
