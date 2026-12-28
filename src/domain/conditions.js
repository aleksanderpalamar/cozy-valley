import { weatherOf } from './climate/climate.js';
import { mealTimeOf } from './dining/mealTimes.js';
import { hasAttended, hasEverJoined } from './festival/editions.js';
import { currentFestival } from './festival/festivalClock.js';
import { isSheltered } from './festival/festivalVenue.js';
import { countItem } from './inventory.js';
import { hasLearned } from './library/learning.js';
import { endingOf, isFinished, isReconciled, isStarted } from './inquiry/inquiry.js';
import { hasClue, isResolved, knowsLegend, listFoundPages } from './legends/folklore.js';
import { QuestStatus } from './questIds.js';
import { seasonOf } from './time/calendar.js';
import { periodOf } from './time/dayPeriod.js';

const hasAll = (known, required) => required.every((entry) => known.includes(entry));

const areQuests = (quests, required, status) =>
  required.every((questId) => quests[questId] === status);

const isFestivalIn = (state, { id, phases }) => {
  const current = currentFestival(state);
  return current?.festivalId === id && phases.includes(current.phase);
};

const CHECKS = Object.freeze({
  facts: ({ exploration }, factIds) => hasAll(exploration.facts, factIds),
  completed: ({ quests }, questIds) => areQuests(quests, questIds, QuestStatus.COMPLETED),
  active: ({ quests }, questIds) => areQuests(quests, questIds, QuestStatus.ACTIVE),
  carries: ({ inventory }, itemId) => countItem(inventory, itemId) > 0,
  raises: ({ homestead }, speciesId) =>
    homestead.animals.some((animal) => animal.speciesId === speciesId),
  heard: ({ story }, chapterIds) => hasAll(Object.keys(story.heard), chapterIds),
  decided: ({ story }, choiceIds) => hasAll(Object.keys(story.choices), choiceIds),
  chose: ({ story }, answers) =>
    Object.entries(answers).every(([choiceId, answerId]) => story.choices[choiceId] === answerId),
  moments: ({ story }, momentIds) => hasAll(story.moments, momentIds),
  knows: (state, lessonIds) => lessonIds.every((lessonId) => hasLearned(state, lessonId)),
  misses: (state, lessonIds) => !lessonIds.some((lessonId) => hasLearned(state, lessonId)),
  legends: (state, legendIds) => legendIds.every((legendId) => knowsLegend(state, legendId)),
  clues: (state, clueIds) => clueIds.every((clueId) => hasClue(state, clueId)),
  met: (state, encounterIds) => encounterIds.every((encounterId) => isResolved(state, encounterId)),
  answered: ({ folklore }, answers) =>
    Object.entries(answers).every(
      ([encounterId, answerId]) => folklore.encounters[encounterId]?.answerId === answerId,
    ),
  pages: (state, count) => listFoundPages(state).length >= count,
  investigating: (state, caseIds) => caseIds.every((caseId) => isStarted(state, caseId)),
  finished: (state, caseIds) => caseIds.every((caseId) => isFinished(state, caseId)),
  ended: (state, endings) =>
    Object.entries(endings).every(([caseId, endingId]) => endingOf(state, caseId) === endingId),
  reconciled: (state, caseIds) => caseIds.every((caseId) => isReconciled(state, caseId)),
  repaired: ({ lighthouse }, repairIds) => hasAll(lighthouse.repaired, repairIds),
  fromDay: ({ clock }, day) => clock.day >= day,
  dayCycle: ({ clock }, { every, on }) => clock.day % every === on,
  periods: ({ clock }, periods) => periods.includes(periodOf(clock)),
  mealTimes: ({ clock }, mealTimes) => mealTimes.includes(mealTimeOf(clock)),
  seasons: (state, seasons) => seasons.includes(seasonOf(state)),
  weathers: (state, weathers) => weathers.includes(weatherOf(state)),
  festival: isFestivalIn,
  sheltered: (state, expected) => {
    const current = currentFestival(state);
    return current !== null && isSheltered(state, current) === expected;
  },
  attended: (state, festivalIds) =>
    festivalIds.every((festivalId) => hasAttended(state, festivalId)),
  joined: (state, activityIds) =>
    activityIds.every((activityId) => hasEverJoined(state, activityId)),
  regionId: (_state, regionId, scene) => scene.regionId === regionId,
  dishes: (_state, itemIds, scene) => itemIds.includes(scene.itemId),
  near: (_state, npcId, scene) => Boolean(scene.companions?.includes(npcId)),
});

export const CONDITIONS = Object.freeze(Object.keys(CHECKS));

export const isMet = (state, when = {}, scene = {}) =>
  Object.entries(when).every(([condition, value]) => CHECKS[condition](state, value, scene));

export const resolvePage = (state, pages, scene) =>
  pages.findLast(({ when }) => isMet(state, when, scene)) ?? pages[0];
