import { weatherOf } from './climate/climate.js';
import { mealTimeOf } from './dining/mealTimes.js';
import { countItem } from './inventory.js';
import { hasLearned } from './library/learning.js';
import { QuestStatus } from './questIds.js';
import { seasonOf } from './time/calendar.js';
import { periodOf } from './time/dayPeriod.js';

const hasAll = (known, required) => required.every((entry) => known.includes(entry));

const areQuests = (quests, required, status) =>
  required.every((questId) => quests[questId] === status);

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
  fromDay: ({ clock }, day) => clock.day >= day,
  periods: ({ clock }, periods) => periods.includes(periodOf(clock)),
  mealTimes: ({ clock }, mealTimes) => mealTimes.includes(mealTimeOf(clock)),
  seasons: (state, seasons) => seasons.includes(seasonOf(state)),
  weathers: (state, weathers) => weathers.includes(weatherOf(state)),
  regionId: (_state, regionId, scene) => scene.regionId === regionId,
  dishes: (_state, itemIds, scene) => itemIds.includes(scene.itemId),
  near: (_state, npcId, scene) => Boolean(scene.companions?.includes(npcId)),
});

export const CONDITIONS = Object.freeze(Object.keys(CHECKS));

export const isMet = (state, when = {}, scene = {}) =>
  Object.entries(when).every(([condition, value]) => CHECKS[condition](state, value, scene));

export const resolvePage = (state, pages, scene) =>
  pages.findLast(({ when }) => isMet(state, when, scene)) ?? pages[0];
