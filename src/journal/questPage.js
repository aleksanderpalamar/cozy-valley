import { QUEST_LINES } from '../domain/dialogueLines.js';
import { villagerVoice } from '../domain/acquaintance.js';
import { NPCS } from '../domain/npcs.js';
import { composeLine } from '../domain/protagonist/composeLine.js';
import { QUESTS, QuestStatus, resolveQuestStatus } from '../domain/quests.js';
import { describeReward } from '../village/questReward.js';
import { summarizeQuest } from '../village/questSummaries.js';
import { BlockKind, JournalPage, goBack } from './journalPages.js';

const GROUPS = Object.freeze([
  Object.freeze({ status: QuestStatus.ACTIVE, name: 'Em andamento' }),
  Object.freeze({ status: QuestStatus.COMPLETED, name: 'Concluídas' }),
]);

const describeGiver = (questId) => `Pedido de ${NPCS[QUESTS[questId].giver].name}`;

const describeStage = (state, questId, status) =>
  status === QuestStatus.COMPLETED ? '✔ Concluída' : summarizeQuest(state, questId).objective;

export const listQuests = (state) =>
  GROUPS.flatMap(({ status, name }) => {
    const questIds = Object.keys(QUESTS).filter((questId) => resolveQuestStatus(state, questId) === status);
    return questIds.map((questId) => ({
      title: QUESTS[questId].title,
      text: '',
      context: `${describeGiver(questId)} · ${describeStage(state, questId, status)}`,
      caseId: null,
      regionId: null,
      category: null,
      frame: { page: JournalPage.QUEST, questId },
      group: `${name} (${questIds.length})`,
    }));
  });

const describeOutcome = (state, questId, isDone) =>
  isDone
    ? { kind: BlockKind.SOLVED, title: 'Como terminou', text: QUEST_LINES[questId].delivered }
    : { kind: BlockKind.TEXT, title: 'O que fazer', text: summarizeQuest(state, questId).objective };

export const describeQuest = (state, { questId }) => {
  const isDone = resolveQuestStatus(state, questId) === QuestStatus.COMPLETED;
  const reward = describeReward(questId);
  const blocks = [
    { kind: BlockKind.TEXT, title: describeGiver(questId), text: QUEST_LINES[questId].offer },
    describeOutcome(state, questId, isDone),
    ...(reward === null ? [] : [{ kind: BlockKind.TEXT, title: isDone ? 'O que você recebeu' : 'Recompensa', text: reward }]),
  ];
  const voice = villagerVoice(state, QUESTS[questId].giver);
  return {
    title: QUESTS[questId].title,
    text: isDone ? 'Missão concluída.' : 'Missão em andamento.',
    blocks: blocks.map((block) => ({ ...block, text: composeLine(block.text, voice) })),
    options: [goBack()],
  };
};
