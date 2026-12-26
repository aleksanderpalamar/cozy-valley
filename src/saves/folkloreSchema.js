import { ACCOUNTS } from '../domain/lore/legends/accounts.js';
import { CLUES } from '../domain/lore/legends/clues.js';
import { ENCOUNTERS } from '../domain/lore/legends/encounters.js';
import { isCount, isRecord } from './schemaChecks.js';

const isUniqueList = (catalog, values) =>
  Array.isArray(values) &&
  values.every((value) => typeof value === 'string' && Object.hasOwn(catalog, value)) &&
  new Set(values).size === values.length;

const isResolution = ([encounterId, resolution]) =>
  Object.hasOwn(ENCOUNTERS, encounterId) &&
  isRecord(resolution) &&
  typeof resolution.answerId === 'string' &&
  Object.hasOwn(ENCOUNTERS[encounterId].answers, resolution.answerId) &&
  isCount(resolution.day) &&
  resolution.day >= 1;

export const isFolklore = (folklore) =>
  isRecord(folklore) &&
  isUniqueList(ACCOUNTS, folklore.accounts) &&
  isUniqueList(CLUES, folklore.clues) &&
  isRecord(folklore.encounters) &&
  Object.entries(folklore.encounters).every(isResolution);

export const isFolkloreCoherent = ({ folklore, clock }) =>
  Object.entries(folklore.encounters).every(
    ([encounterId, { day }]) =>
      day <= clock.day && folklore.clues.includes(ENCOUNTERS[encounterId].clueId),
  );
