import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OfflineStatus } from '../src/offline/offlineClient.js';
import { watchForUpdates } from '../src/offline/watchForUpdates.js';
import { OFFLINE_TEXTS } from '../src/offline/offlineMessages.js';
import { OfflineSupport, resolveOfflineSupport } from '../src/offline/offlineSupport.js';

const container = {};

test('o cache de produção não interfere no desenvolvimento', () => {
  const support = resolveOfflineSupport({ isEnabled: false, isSecureContext: true, container });
  assert.equal(support, OfflineSupport.OFF);
});

test('sem HTTPS, avisa em vez de falhar em silêncio', () => {
  const support = resolveOfflineSupport({ isEnabled: true, isSecureContext: false });
  assert.equal(support, OfflineSupport.INSECURE);
  assert.match(OFFLINE_TEXTS[OfflineStatus.INSECURE], /HTTPS/);
});

test('em HTTPS ou localhost, usa o Service Worker quando existe', () => {
  const secure = { isEnabled: true, isSecureContext: true };
  assert.equal(resolveOfflineSupport({ ...secure, container }), OfflineSupport.AVAILABLE);
  assert.equal(resolveOfflineSupport(secure), OfflineSupport.OFF);
});

test('procura atualização quando a conexão volta ou o aplicativo sai do segundo plano', () => {
  const document = Object.assign(new EventTarget(), { visibilityState: 'hidden' });
  const page = Object.assign(new EventTarget(), { document });
  let searches = 0;
  watchForUpdates(page, () => (searches += 1));
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(searches, 0);
  document.visibilityState = 'visible';
  document.dispatchEvent(new Event('visibilitychange'));
  page.dispatchEvent(new Event('online'));
  assert.equal(searches, 2);
});
