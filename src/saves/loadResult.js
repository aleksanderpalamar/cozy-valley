import { SaveProblem, isDamage } from './saveCodec.js';

export const LoadStatus = Object.freeze({
  EMPTY: 'empty',
  LOADED: 'loaded',
  RECOVERED: 'recovered',
  DAMAGED: 'damaged',
  NEWER_VERSION: 'newer-version',
  UNREADABLE: 'unreadable',
});

export const tokenOf = (raw) => raw?.checksum ?? null;

const openFarewell = (farewell, origin, codec) => {
  const isContinuation =
    Array.isArray(farewell?.parents) && farewell.parents.includes(tokenOf(origin));
  return isContinuation ? codec.open(farewell.save) : null;
};

const resolveFound = ({ status, origin, save }, { farewell: raw }, codec) => {
  const farewell = openFarewell(raw, origin, codec);
  return { status, origin, save: farewell?.ok ? farewell.save : save };
};

const resolveUnsaved = ({ current, farewell }, codec) => {
  const opened = openFarewell(farewell, current, codec);
  return opened?.ok
    ? { status: LoadStatus.LOADED, save: opened.save }
    : { status: LoadStatus.EMPTY };
};

const resolveStatus = (records, codec) => {
  const current = codec.open(records.current);
  const previous = codec.open(records.previous);
  if (current.ok) {
    const found = { status: LoadStatus.LOADED, origin: records.current, save: current.save };
    return resolveFound(found, records, codec);
  }
  if (current.problem === SaveProblem.UNSUPPORTED) {
    return { status: LoadStatus.NEWER_VERSION, raw: records.current };
  }
  if (previous.ok) {
    const found = { status: LoadStatus.RECOVERED, origin: records.previous, save: previous.save };
    return resolveFound(found, records, codec);
  }
  if (previous.problem === SaveProblem.UNSUPPORTED) {
    return { status: LoadStatus.NEWER_VERSION, raw: records.previous };
  }
  if (isDamage(current.problem)) {
    return { status: LoadStatus.DAMAGED, raw: records.current, issues: current.issues };
  }
  return isDamage(previous.problem)
    ? { status: LoadStatus.DAMAGED, raw: records.previous, issues: previous.issues }
    : resolveUnsaved(records, codec);
};

export const findDamaged = ({ current, damaged }, codec) =>
  isDamage(codec.open(current).problem) ? current : (damaged ?? null);

export const resolveLoad = (records, codec) => ({
  ...resolveStatus(records, codec),
  damaged: findDamaged(records, codec),
});
