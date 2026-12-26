import { ACCOUNTS } from '../lore/legends/accounts.js';
import { CLUES } from '../lore/legends/clues.js';
import { ENCOUNTERS } from '../lore/legends/encounters.js';
import { LEGENDS } from './catalog.js';

export const createFolklore = () => ({ accounts: [], clues: [], encounters: {} });

const withFolklore = (state, changes) => ({
  ...state,
  folklore: { ...state.folklore, ...changes },
});

export const hasHeardAccount = ({ folklore }, accountId) => folklore.accounts.includes(accountId);

export const hasClue = ({ folklore }, clueId) => folklore.clues.includes(clueId);

export const isResolved = ({ folklore }, encounterId) =>
  Object.hasOwn(folklore.encounters, encounterId);

export const hearAccount = (state, accountId) => {
  if (!Object.hasOwn(ACCOUNTS, accountId) || hasHeardAccount(state, accountId)) return state;
  return withFolklore(state, { accounts: [...state.folklore.accounts, accountId] });
};

export const seeClue = (state, clueId) => {
  if (!Object.hasOwn(CLUES, clueId) || hasClue(state, clueId)) return state;
  return withFolklore(state, { clues: [...state.folklore.clues, clueId] });
};

const isAnswer = (encounterId, answerId) =>
  Object.hasOwn(ENCOUNTERS, encounterId) &&
  Object.hasOwn(ENCOUNTERS[encounterId].answers, answerId);

export const resolveEncounter = (state, encounterId, answerId) => {
  if (!isAnswer(encounterId, answerId) || isResolved(state, encounterId)) return state;
  const encounters = {
    ...state.folklore.encounters,
    [encounterId]: { answerId, day: state.clock.day },
  };
  return seeClue(withFolklore(state, { encounters }), ENCOUNTERS[encounterId].clueId);
};

export const knowsLegend = (state, legendId) =>
  state.library.lessons.includes(LEGENDS[legendId].lessonId) ||
  state.folklore.accounts.some((accountId) => ACCOUNTS[accountId].legendId === legendId) ||
  state.folklore.clues.some((clueId) => CLUES[clueId].legendIds.includes(legendId));

export const listFoundPages = (state) =>
  Object.keys(CLUES).filter((clueId) => CLUES[clueId].isPage && hasClue(state, clueId));
