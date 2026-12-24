import { LoadStatus, resolveLoad, tokenOf } from './loadResult.js';
import { SaveProblem } from './saveCodec.js';

export const SaveOutcome = Object.freeze({
  SAVED: 'saved',
  CONFLICT: 'conflict',
  FAILED: 'failed',
});

const revisionOf = (raw) => (Number.isSafeInteger(raw?.revision) ? raw.revision : null);

const nextRevision = ({ current, previous }) =>
  Math.max(revisionOf(current) ?? 0, revisionOf(previous) ?? 0) + 1;

export const createSaveVault = ({ storage, codec, reportError = console.error }) => {
  let observedToken = null;
  let parentTokens = [];
  let lastRevision = 0;

  const isWorthKeeping = (raw) => {
    const opened = codec.open(raw);
    return opened.ok || opened.problem === SaveProblem.UNSUPPORTED;
  };

  const rotate = (data) => (records) => ({
    current: codec.seal({ data, revision: nextRevision(records), savedAt: Date.now() }),
    previous: isWorthKeeping(records.current) ? records.current : records.previous,
  });

  const bury = () => ({ current: codec.createTombstone(), previous: null, farewell: null });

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

  return {
    async load() {
      try {
        const records = await storage.read();
        const result = resolveLoad(records, codec);
        observe(records.current);
        parentTokens = [observedToken, tokenOf(result.origin)];
        return result;
      } catch (error) {
        reportError(error);
        return { status: LoadStatus.UNREADABLE };
      }
    },
    async stash(data) {
      const save = codec.seal({ data, revision: lastRevision + 1, savedAt: Date.now() });
      try {
        await storage.stash({ parents: parentTokens, save });
      } catch (error) {
        reportError(error);
      }
    },
    async peek() {
      try {
        return resolveLoad(await storage.read(), codec);
      } catch (error) {
        reportError(error);
        return { status: LoadStatus.UNREADABLE };
      }
    },
    save: (data) => write(rotate(data), ({ current }) => tokenOf(current) === observedToken),
    fill: (data) => write(rotate(data), isEmpty),
    replace: (data) => write(rotate(data), () => true),
    erase: () => write(bury, () => true),
  };
};
