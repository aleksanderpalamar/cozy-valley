import { createNoticeApi } from '../push/noticeApi.js';
import { createNoticeRuntime } from './noticeRuntime.js';
import { createPrecache } from './precache.js';
import { createWorkerRuntime } from './workerRuntime.js';

const scope = new URL('./', self.location.href).href;

const build = __OFFLINE_BUILD__;

const runtime = createWorkerRuntime({
  precache: createPrecache({ caches: self.caches, build, scope }),
  release: build.release,
  scope,
  fetch: (request) => self.fetch(request),
  clients: self.clients,
  skipWaiting: () => self.skipWaiting(),
});

const notices = createNoticeRuntime({
  registration: self.registration,
  clients: self.clients,
  api: createNoticeApi({ baseUrl: scope, fetch: (...request) => self.fetch(...request) }),
  scope,
});

self.addEventListener('install', (event) => event.waitUntil(runtime.install()));

self.addEventListener('activate', (event) => event.waitUntil(runtime.activate()));

self.addEventListener('fetch', (event) => {
  const target = runtime.resolve(event.request);
  if (target !== null) event.respondWith(runtime.respond(target, event.request));
});

self.addEventListener('message', (event) => {
  const [port] = event.ports;
  event.waitUntil(runtime.receive(event.data).then((reply) => port?.postMessage(reply)));
});

self.addEventListener('push', (event) => event.waitUntil(notices.receive(event.data)));

self.addEventListener('notificationclick', (event) =>
  event.waitUntil(notices.open(event.notification)),
);

self.addEventListener('pushsubscriptionchange', (event) => event.waitUntil(notices.renew(event)));
