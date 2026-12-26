import { learnFacts } from './exploration.js';
import { removeItem } from './inventory.js';
import { ItemId } from './items.js';
import { FactId } from './lore/facts.js';
import { MomentId } from './lore/storyIds.js';
import { QuestId, QuestStatus } from './questIds.js';
import { keepMoment } from './story.js';

const CLAPPER_COUNT = 1;

export const isBellRung = ({ exploration }) => exploration.facts.includes(FactId.BELL_VOICE);

const awaitTelling = ({ quests }) => ({ ...quests, [QuestId.BELL]: QuestStatus.ACTIVE });

const hangClapper = (state) => {
  const removal = removeItem(state.inventory, ItemId.BELL_TONGUE, CLAPPER_COUNT);
  if (!removal.ok) return removal;
  const hung = { ...state, inventory: removal.inventory, quests: awaitTelling(state) };
  return { ok: true, state: learnFacts(hung, [FactId.SILENT_BELL, FactId.BELL_VOICE]) };
};

export const ringBell = (state) => {
  const isFirst = !isBellRung(state);
  const hanging = isFirst ? hangClapper(state) : { ok: true, state };
  if (!hanging.ok) return hanging;
  return { ok: true, isFirst, state: keepMoment(hanging.state, MomentId.FIRST_TOLL) };
};
