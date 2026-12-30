import { WorkerMessage } from './messages.js';
import { OfflineStatus, SearchOutcome, UpdateOutcome, WorkerState } from './offlineStates.js';

const TAKEOVER_MS = 10_000;

const untilInstalled = (worker) =>
  new Promise((resolve) => {
    const check = () => {
      if (worker.state === WorkerState.INSTALLING) return;
      worker.removeEventListener('statechange', check);
      resolve();
    };
    worker.addEventListener('statechange', check);
    check();
  });

export const createOfflineClient = ({
  container,
  workerUrl,
  send,
  isPlaying,
  reload,
  onStatus,
  later = setTimeout,
}) => {
  const wasControlled = Boolean(container.controller);
  let registration = null;
  let status = null;
  let isApplying = false;
  let hasReloaded = false;

  const setStatus = (nextStatus) => {
    if (nextStatus === status) return;
    status = nextStatus;
    onStatus(status);
  };

  const refresh = async () => {
    const { active, waiting } = registration;
    if (!active) return setStatus(OfflineStatus.PREPARING);
    if (waiting) return setStatus(OfflineStatus.UPDATE_READY);
    const reply = await send(active, { type: WorkerMessage.CHECK });
    return setStatus(reply?.isReady ? OfflineStatus.READY : OfflineStatus.INCOMPLETE);
  };

  const follow = (worker) => {
    let lastState = worker.state;
    if (!registration.active) setStatus(OfflineStatus.PREPARING);
    worker.addEventListener('statechange', () => {
      const hasFailed =
        lastState === WorkerState.INSTALLING && worker.state === WorkerState.REDUNDANT;
      lastState = worker.state;
      if (!hasFailed) refresh();
      else setStatus(registration.active ? OfflineStatus.UPDATE_FAILED : OfflineStatus.INCOMPLETE);
    });
  };

  const adopt = (nextRegistration) => {
    if (nextRegistration === registration) return;
    registration = nextRegistration;
    registration.addEventListener('updatefound', () => follow(registration.installing));
    if (registration.installing) follow(registration.installing);
  };

  const lookForUpdate = async () => {
    try {
      await registration.update();
      return true;
    } catch {
      await refresh();
      return false;
    }
  };

  const reloadOnce = () => {
    if (hasReloaded) return;
    hasReloaded = true;
    reload();
  };

  container.addEventListener('controllerchange', () => {
    if (isApplying || (wasControlled && !isPlaying())) reloadOnce();
  });

  const connect = async () => {
    try {
      adopt(await container.register(workerUrl, { updateViaCache: 'none' }));
    } catch (error) {
      console.warn(error);
      setStatus(OfflineStatus.INCOMPLETE);
      return false;
    }
    await refresh();
    return lookForUpdate();
  };

  return {
    connect,
    get hasUpdate() {
      return Boolean(registration?.waiting);
    },
    async search() {
      const isOnline = await connect();
      if (registration?.waiting) return SearchOutcome.READY;
      if (!isOnline) return SearchOutcome.OFFLINE;
      if (!registration.installing) return SearchOutcome.CURRENT;
      await untilInstalled(registration.installing);
      return registration.waiting ? SearchOutcome.READY : SearchOutcome.FAILED;
    },
    async describeNewest() {
      const worker = registration?.waiting ?? registration?.active ?? null;
      return worker === null ? null : send(worker, { type: WorkerMessage.DESCRIBE });
    },
    async applyUpdate() {
      if (!registration?.waiting) return UpdateOutcome.NONE;
      isApplying = true;
      const reply = await send(registration.waiting, { type: WorkerMessage.APPLY });
      if (reply?.isApplied) {
        later(reloadOnce, TAKEOVER_MS);
        return UpdateOutcome.APPLIED;
      }
      isApplying = false;
      if (reply === null) return UpdateOutcome.FAILED;
      setStatus(OfflineStatus.UPDATE_BLOCKED);
      return UpdateOutcome.BLOCKED;
    },
  };
};
