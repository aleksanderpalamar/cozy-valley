import { WorkerMessage } from '../../src/offline/messages.js';
import { createOfflineClient } from '../../src/offline/offlineClient.js';

export const flush = () => new Promise((resolve) => setImmediate(resolve));

export const createWorker = (state) => Object.assign(new EventTarget(), { state });
export const advance = (worker, state) => {
  worker.state = state;
  worker.dispatchEvent(new Event('statechange'));
};

export const createScenario = ({ active = null, waiting = null } = {}) => {
  const registration = Object.assign(new EventTarget(), {
    active,
    waiting,
    installing: null,
    updates: 0,
    update: async () => void (registration.updates += 1),
  });
  const container = Object.assign(new EventTarget(), {
    failure: null,
    register: async () => {
      if (container.failure) throw container.failure;
      return registration;
    },
  });
  const replies = { [WorkerMessage.CHECK]: { isReady: true }, [WorkerMessage.APPLY]: { isApplied: true } };
  const statuses = [];
  const sent = [];
  const timers = [];
  const page = { reloads: 0, isPlaying: false };
  const client = createOfflineClient({
    container,
    workerUrl: '/sw.js',
    send: async (worker, message) => (sent.push([worker, message.type]), replies[message.type]),
    isPlaying: () => page.isPlaying,
    reload: () => (page.reloads += 1),
    onStatus: (status) => statuses.push(status),
    later: (action) => timers.push(action),
  });
  const install = (state = 'installing') => {
    const worker = createWorker(state);
    registration.installing = worker;
    registration.dispatchEvent(new Event('updatefound'));
    return worker;
  };
  return { registration, container, replies, statuses, sent, page, client, install, timers };
};
