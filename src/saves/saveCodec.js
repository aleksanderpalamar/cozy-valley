import { isPlainTree } from './canonicalJson.js';
import { digestOf } from './integrity.js';
import { SAVE_MIGRATIONS, SAVE_VERSION } from './saveMigrations.js';
import { findSaveIssues } from './saveSchema.js';
import { isCount, isDuration, isRecord } from './schemaChecks.js';

const SAVE_FORMAT = 'cozy-valley-save';
const MAX_TIMESTAMP = 8.64e15;

export const SaveProblem = Object.freeze({
  ABSENT: 'absent',
  CORRUPTED: 'corrupted',
  INCONSISTENT: 'inconsistent',
  UNSUPPORTED: 'unsupported',
});

const DAMAGES = Object.freeze([SaveProblem.CORRUPTED, SaveProblem.INCONSISTENT]);

export const isDamage = (problem) => DAMAGES.includes(problem);

const reject = (problem, issues = []) => ({ ok: false, problem, issues });

const isAbsent = (raw) => raw === null || raw === undefined || raw.erased === true;

const isEnvelope = (raw) =>
  isRecord(raw) &&
  raw.format === SAVE_FORMAT &&
  Number.isSafeInteger(raw.version) &&
  raw.version > 0;

const isIntact = (raw) =>
  isCount(raw.revision) &&
  isDuration(raw.savedAt) &&
  raw.savedAt <= MAX_TIMESTAMP &&
  isPlainTree(raw.data) &&
  raw.checksum === digestOf(raw);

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
  findIssues = findSaveIssues,
} = {}) => ({
  findIssues,
  seal({ data, revision, savedAt }) {
    const save = { version, revision, savedAt, data };
    return { format: SAVE_FORMAT, ...save, checksum: digestOf(save) };
  },
  createTombstone: () => ({ erased: true, checksum: `${Date.now()}-${Math.random()}` }),
  open(raw) {
    if (isAbsent(raw)) return reject(SaveProblem.ABSENT);
    if (!isEnvelope(raw)) return reject(SaveProblem.CORRUPTED);
    if (raw.version > version) return reject(SaveProblem.UNSUPPORTED);
    if (!isIntact(raw)) return reject(SaveProblem.CORRUPTED);

    const migration = migrate(raw.data, raw.version, version, migrations);
    if (!migration.ok) return migration;
    const issues = findIssues(migration.data);
    if (issues.length > 0) return reject(SaveProblem.INCONSISTENT, issues);
    const { revision, savedAt } = raw;
    return { ok: true, save: { version, revision, savedAt, data: migration.data } };
  },
});
