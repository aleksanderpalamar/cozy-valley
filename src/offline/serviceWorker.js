import { createPrecache } from './precache.js';
import { createWorkerRuntime } from './workerRuntime.js';

const scope = new URL('./', self.location.href).href;

const runtime = createWorkerRuntime({
  precache: createPrecache({ caches: self.caches, build: __OFFLINE_BUILD__, scope }),
  scope,
  fetch: (request) => self.fetch(request),
  clients: self.clients,
  skipWaiting: () => self.skipWaiting(),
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
