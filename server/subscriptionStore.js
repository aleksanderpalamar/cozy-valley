import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const FOLDER = 'inscricoes';
const SUFFIX = '.json';
const PRIVATE_FILE = 0o600;
const DAY_MS = 24 * 60 * 60 * 1000;

export const MAX_SUBSCRIPTIONS = 20_000;
export const KEPT_DAYS = 180;

export const StoreOutcome = Object.freeze({ STORED: 'stored', FULL: 'full' });

const nameOf = (endpoint) => createHash('sha256').update(endpoint).digest('hex') + SUFFIX;

const ignoreMissing = (error) => {
  if (error.code !== 'ENOENT') throw error;
  return null;
};

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const createSubscriptionStore = async ({
  directory,
  limit = MAX_SUBSCRIPTIONS,
  now = Date.now,
}) => {
  const folder = join(directory, FOLDER);
  await mkdir(folder, { recursive: true, mode: 0o700 });
  const names = new Set((await readdir(folder)).filter((name) => name.endsWith(SUFFIX)));
  const today = () => Math.floor(now() / DAY_MS);

  const read = async (name) => {
    const text = await readFile(join(folder, name), 'utf8').catch(ignoreMissing);
    return text === null ? null : parse(text);
  };

  const write = async (name, record) => {
    const draft = join(folder, `${randomUUID()}.parte`);
    await writeFile(draft, JSON.stringify(record), { mode: PRIVATE_FILE });
    await rename(draft, join(folder, name));
    names.add(name);
  };

  const discard = async (name) => {
    names.delete(name);
    await rm(join(folder, name), { force: true });
  };

  return {
    get size() {
      return names.size;
    },
    async save({ endpoint, keys }) {
      const name = nameOf(endpoint);
      if (!names.has(name) && names.size >= limit) return StoreOutcome.FULL;
      const known = await read(name);
      await write(name, { endpoint, keys, seenOn: today(), lastVersion: known?.lastVersion ?? null });
      return StoreOutcome.STORED;
    },
    remove: (endpoint) => discard(nameOf(endpoint)),
    async noteDelivery(endpoint, lastVersion) {
      const name = nameOf(endpoint);
      const known = names.has(name) ? await read(name) : null;
      if (known !== null) await write(name, { ...known, lastVersion });
    },
    async list() {
      const found = [];
      for (const name of [...names]) {
        const record = await read(name);
        const isKept = record !== null && today() - record.seenOn <= KEPT_DAYS;
        if (isKept) found.push(record);
        else await discard(name);
      }
      return found;
    },
  };
};
