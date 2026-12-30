import { LoadStatus, findDamaged, resolveLoad, tokenOf } from './loadResult.js';
import { canonicalize } from './canonicalJson.js';
import { SaveProblem } from './saveCodec.js';

export const SaveOutcome = Object.freeze({
  SAVED: 'saved',
  CONFLICT: 'conflict',
  FAILED: 'failed',
  INVALID: 'invalid',
});

const NEVER_SHOWN = Symbol('never-shown');

const revisionOf = (raw) => (Number.isSafeInteger(raw?.revision) ? raw.revision : null);

const nextRevision = ({ current, previous }) =>
  Math.max(revisionOf(current) ?? 0, revisionOf(previous) ?? 0) + 1;

export const createSaveVault = ({ storage, codec, reportError = console.error }) => {
  let observedToken = null;
  let shownToken = NEVER_SHOWN;
  let parentTokens = [];
  let lastRevision = 0;

  const isWorthKeeping = (raw) => {
    const opened = codec.open(raw);
    return opened.ok || opened.problem === SaveProblem.UNSUPPORTED;
  };

  const rotate = (data) => (records) => ({
    current: codec.seal({ data, revision: nextRevision(records), savedAt: Date.now() }),
    previous: isWorthKeeping(records.current) ? records.current : records.previous,
    damaged: findDamaged(records, codec),
  });

  const bury = () => ({
    current: codec.createTombstone(),
    previous: null,
    farewell: null,
    damaged: null,
  });

  const isEmpty = (records) => resolveLoad(records, codec).status === LoadStatus.EMPTY;

  const observe = (current) => {
    observedToken = tokenOf(current);
    parentTokens = [observedToken];
    lastRevision = revisionOf(current) ?? lastRevision;
  };

  const write = async (createNext, canReplace) => {
    let written = null;
    try {
      const isWritten = await storage.write((records) => {
        if (!canReplace(records)) return null;
        const next = createNext(records);
        written = next.current;
        parentTokens = [observedToken, tokenOf(written)];
        return next;
      });
      if (!isWritten) return SaveOutcome.CONFLICT;
      observe(written);
      return SaveOutcome.SAVED;
    } catch (error) {
      reportError(error);
      return SaveOutcome.FAILED;
    }
  };

  const writeData = async (data, canReplace) => {
    const issues = codec.findIssues(data);
    if (issues.length > 0) {
      reportError(new Error(`Partida inconsistente, não gravada: ${issues.join(', ')}`));
      return SaveOutcome.INVALID;
    }
    return write(rotate(data), canReplace);
  };

  const isObserved = ({ current }) => tokenOf(current) === observedToken;
  const isAsShown = (records) =>
    shownToken === NEVER_SHOWN ||
    isObserved(records) ||
    tokenOf(records.current) === shownToken;

  return {
    async load() {
      try {
        const records = await storage.read();
        const result = resolveLoad(records, codec);
        observe(records.current);
        shownToken = observedToken;
        parentTokens = [observedToken, tokenOf(result.origin)];
        return result;
      } catch (error) {
        reportError(error);
        return { status: LoadStatus.UNREADABLE };
      }
    },
    async stash(data) {
      if (codec.findIssues(data).length > 0) return;
      const save = codec.seal({ data, revision: lastRevision + 1, savedAt: Date.now() });
      try {
        await storage.stash({ parents: parentTokens, save });
      } catch (error) {
        reportError(error);
      }
    },
    async peek() {
      try {
        const records = await storage.read();
        shownToken = tokenOf(records.current);
        return resolveLoad(records, codec);
      } catch (error) {
        reportError(error);
        return { status: LoadStatus.UNREADABLE };
      }
    },
    async confirm(data) {
      try {
        const opened = codec.open((await storage.read()).current);
        return opened.ok && canonicalize(opened.save.data) === canonicalize(data);
      } catch (error) {
        reportError(error);
        return false;
      }
    },
    save: (data) => writeData(data, isObserved),
    fill: (data) => writeData(data, isEmpty),
    replace: (data) => writeData(data, isAsShown),
    erase: () => write(bury, isAsShown),
  };
};
