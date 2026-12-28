import { ActivityId, Involvement } from '../domain/festival/festivalIds.js';
import { FESTIVALS } from '../domain/festival/festivals.js';
import { GAMES } from '../domain/minigames/games.js';
import { NpcId } from '../domain/npcs.js';
import { isKnown, isRecord } from './schemaChecks.js';

const EDITION_ID = /^(.+)-([1-9]\d*)$/;

const readFestivalId = (editionId) => EDITION_ID.exec(editionId)?.[1] ?? null;

const isEditionId = (editionId) => Object.hasOwn(FESTIVALS, readFestivalId(editionId) ?? '');

const isOfferedIn = (editionId, activityId) =>
  isEditionId(editionId) && FESTIVALS[readFestivalId(editionId)].activities.includes(activityId);

const isWork = (editionId, activityId, play) =>
  isOfferedIn(editionId, activityId) && Object.hasOwn(GAMES, activityId) && GAMES[activityId].isPlay(play);

const isEdition = ([editionId, edition]) =>
  isEditionId(editionId) &&
  isRecord(edition) &&
  isRecord(edition.done) &&
  Object.entries(edition.done).every(
    ([activityId, involvement]) =>
      isOfferedIn(editionId, activityId) && isKnown(Involvement, involvement),
  ) &&
  isRecord(edition.works) &&
  Object.entries(edition.works).every(([activityId, play]) => isWork(editionId, activityId, play)) &&
  typeof edition.hasKeepsake === 'boolean' &&
  (edition.partner === null ||
    (isKnown(NpcId, edition.partner) && edition.done[ActivityId.DANCE] === Involvement.JOINED));

const isDraft = (draft) =>
  draft === null || (isRecord(draft) && isWork(draft.editionId, draft.activityId, draft.play));

export const areFestivals = (festivals) =>
  isRecord(festivals) &&
  isRecord(festivals.editions) &&
  Object.entries(festivals.editions).every(isEdition) &&
  isDraft(festivals.draft);
