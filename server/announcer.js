import { readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Delivery } from './pushSender.js';
import { isNewer, readVersion } from './versions.js';

const RECORD_FILE = 'ultima-versao';
const LANES = 8;

export const Announcement = Object.freeze({
  DONE: 'enviado',
  REPEATED: 'ja-enviado',
  PARTIAL: 'incompleto',
  NOT_LIVE: 'fora-do-ar',
});

const readFrom = async (path) => {
  try {
    return readVersion(await readFile(path, 'utf8'));
  } catch {
    return null;
  }
};

const isIncomplete = ({ sent, refused, failed }) => failed > 0 || (refused > 0 && sent === 0);

const inLanes = async (items, action) => {
  const queue = [...items];
  const work = async () => {
    while (queue.length > 0) await action(queue.shift());
  };
  await Promise.all(Array.from({ length: LANES }, work));
};

export const createAnnouncer = ({ store, send, directory, versionFile }) => {
  const recordFile = join(directory, RECORD_FILE);
  let running = Promise.resolve();

  const conclude = async (version) => {
    await writeFile(`${recordFile}.parte`, version, { mode: 0o600 });
    await rename(`${recordFile}.parte`, recordFile);
  };

  const deliver = async (version, counts) => {
    const waiting = (await store.list()).filter(({ lastVersion }) => isNewer(version, lastVersion));
    await inLanes(waiting, async (subscription) => {
      const delivery = await send(subscription, { version });
      counts[delivery] += 1;
      if (delivery === Delivery.SENT) await store.noteDelivery(subscription.endpoint, version);
      if (delivery === Delivery.GONE) await store.remove(subscription.endpoint);
    });
  };

  const announceOnce = async (version) => {
    const counts = Object.fromEntries(Object.values(Delivery).map((delivery) => [delivery, 0]));
    if ((await readFrom(versionFile)) !== version) return { result: Announcement.NOT_LIVE, ...counts };
    if (!isNewer(version, await readFrom(recordFile))) return { result: Announcement.REPEATED, ...counts };
    await deliver(version, counts);
    if (isIncomplete(counts)) return { result: Announcement.PARTIAL, ...counts };
    await conclude(version);
    return { result: Announcement.DONE, ...counts };
  };

  return (version) => {
    const turn = running.then(() => announceOnce(version));
    running = turn.catch(() => {});
    return turn;
  };
};
