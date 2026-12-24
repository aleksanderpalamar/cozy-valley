import { checksumOf } from './checksum.js';
import { SAVE_MIGRATIONS, SAVE_VERSION } from './saveMigrations.js';
import { isRecord, isValidSaveData } from './saveSchema.js';

const SAVE_FORMAT = 'cozy-valley-save';

export const SaveProblem = Object.freeze({
  ABSENT: 'absent',
  CORRUPTED: 'corrupted',
  UNSUPPORTED: 'unsupported',
});

const reject = (problem) => ({ ok: false, problem });

const signatureOf = ({ version, revision, savedAt, data }) =>
  checksumOf([version, revision, savedAt, data]);

const isAbsent = (raw) => raw === null || raw === undefined || raw.erased === true;

const isEnvelope = (raw) =>
  isRecord(raw) &&
  raw.format === SAVE_FORMAT &&
  Number.isSafeInteger(raw.version) &&
  raw.version > 0;

const migrate = (data, from, to, migrations) => {
  let migrated = data;
  for (let version = from; version < to; version += 1) {
    const upgrade = migrations[version];
    if (!upgrade) return reject(SaveProblem.UNSUPPORTED);
    try {
      migrated = upgrade(migrated);
    } catch {
      return reject(SaveProblem.UNSUPPORTED);
    }
  }
  return { ok: true, data: migrated };
};

export const createSaveCodec = ({
  version = SAVE_VERSION,
  migrations = SAVE_MIGRATIONS,
  isValid = isValidSaveData,
} = {}) => ({
  seal({ data, revision, savedAt }) {
    const save = { version, revision, savedAt, data };
    return { format: SAVE_FORMAT, ...save, checksum: signatureOf(save) };
  },
  createTombstone: () => ({ erased: true, checksum: `${Date.now()}-${Math.random()}` }),
  open(raw) {
    if (isAbsent(raw)) return reject(SaveProblem.ABSENT);
    if (!isEnvelope(raw)) return reject(SaveProblem.CORRUPTED);
    if (raw.version > version) return reject(SaveProblem.UNSUPPORTED);
    if (raw.checksum !== signatureOf(raw)) return reject(SaveProblem.CORRUPTED);

    const migration = migrate(raw.data, raw.version, version, migrations);
    if (!migration.ok) return migration;
    if (!isValid(migration.data)) return reject(SaveProblem.CORRUPTED);
    const { revision, savedAt } = raw;
    return { ok: true, save: { version, revision, savedAt, data: migration.data } };
  },
});
