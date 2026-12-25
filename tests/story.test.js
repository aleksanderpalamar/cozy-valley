import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findNextChapter, findPendingChapter } from '../src/domain/chapters.js';
import { isMet } from '../src/domain/conditions.js';
import { ConversationAction, resolveConversation } from '../src/domain/conversation.js';
import { createGameState } from '../src/domain/gameState.js';
import { ChapterId, ChoiceId, MomentId } from '../src/domain/lore/storyIds.js';
import { NpcId } from '../src/domain/npcs.js';
import { QuestId, QuestStatus, acceptQuest, canDeliver, completeQuest } from '../src/domain/quests.js';
import { hearChapter, keepMoment, makeChoice } from '../src/domain/story.js';
import { answerChoice, tellChapter } from '../src/domain/storytelling.js';
import { atTime } from '../src/domain/time/timeConfig.js';

const on = (day, changes = {}) => ({
  ...createGameState(),
  metNpcs: Object.values(NpcId),
  clock: { day, minutes: atTime(10) },
  ...changes,
});
const actionsOf = ({ options }) => options.map(({ action }) => action.type);

test('cada morador conta um capítulo por dia, na ordem, sem prazo', () => {
  assert.equal(findNextChapter(on(1), NpcId.AMORA), null);
  const first = findNextChapter(on(2), NpcId.AMORA);
  assert.equal(first.id, ChapterId.AMORA_STANDING);

  const heard = hearChapter(on(2), first.id);
  assert.equal(findNextChapter(heard, NpcId.AMORA), null);
  const later = { ...heard, clock: { day: 40, minutes: 0 } };
  assert.equal(findNextChapter(later, NpcId.AMORA).id, ChapterId.AMORA_SUNDAYS);
  assert.equal(findNextChapter(heard, NpcId.BENTO).id, ChapterId.BENTO_STALL);
});

test('ouvir de novo não muda o dia registrado', () => {
  const heard = hearChapter(on(2), ChapterId.AMORA_STANDING);
  const again = hearChapter({ ...heard, clock: { day: 9, minutes: 0 } }, ChapterId.AMORA_STANDING);
  assert.equal(again.story, heard.story);
});

test('a conversa oferece o capítulo, e ele só conta como ouvido no fim', () => {
  const state = on(2);
  assert.ok(actionsOf(resolveConversation(state, NpcId.AMORA)).includes(ConversationAction.HEAR));
  const start = tellChapter(state, ChapterId.AMORA_STANDING, 0);
  assert.deepEqual(actionsOf(start), [ConversationAction.HEAR]);
  assert.equal(start.state, state);
  const { page } = start.options[0].action;
  const end = tellChapter(state, ChapterId.AMORA_STANDING, page);
  assert.deepEqual(end.state.story.heard, { [ChapterId.AMORA_STANDING]: 2 });
  assert.ok(actionsOf(end).includes(ConversationAction.CLOSE));
});

test('uma escolha pode esperar, é feita uma vez e muda o que se ouve depois', () => {
  const heard = tellChapter(on(5), ChapterId.BENTO_SUNDAY, 1);
  assert.equal(heard.options[heard.selected].action.type, ConversationAction.CLOSE);
  assert.equal(findPendingChapter(heard.state, NpcId.BENTO).id, ChapterId.BENTO_SUNDAY);
  assert.ok(actionsOf(resolveConversation(heard.state, NpcId.BENTO)).includes(ConversationAction.HEAR));

  const answered = answerChoice(heard.state, ChoiceId.SUNDAY, 'close');
  assert.equal(findPendingChapter(answered.state, NpcId.BENTO), null);
  assert.equal(makeChoice(answered.state, ChoiceId.SUNDAY, 'open'), answered.state);
  assert.equal(isMet(answered.state, { chose: { [ChoiceId.SUNDAY]: 'close' } }), true);
  assert.equal(isMet(answered.state, { chose: { [ChoiceId.SUNDAY]: 'open' } }), false);
});

test('resposta desconhecida não altera nada', () => {
  const state = on(2);
  assert.equal(makeChoice(state, ChoiceId.SUNDAY, 'nunca'), state);
});

test('um momento é guardado uma única vez', () => {
  const kept = keepMoment(on(1), MomentId.BEACH_DUSK);
  assert.deepEqual(kept.story.moments, [MomentId.BEACH_DUSK]);
  assert.equal(keepMoment(kept, MomentId.BEACH_DUSK), kept);
});

test('missão de vínculo se cumpre com um acontecimento e não consome itens', () => {
  const ready = hearChapter(on(3, { quests: { [QuestId.SOUP]: QuestStatus.COMPLETED } }), ChapterId.AMORA_SUNDAYS);
  const accepted = acceptQuest(ready, QuestId.TABLE).state;
  assert.equal(canDeliver(accepted, QuestId.TABLE), false);
  assert.equal(findNextChapter(accepted, NpcId.CORA).id, ChapterId.CORA_INVITE);

  const invited = hearChapter(accepted, ChapterId.CORA_INVITE);
  assert.equal(canDeliver(invited, QuestId.TABLE), true);
  const done = completeQuest(invited, QuestId.TABLE).state;
  assert.equal(done.quests[QuestId.TABLE], QuestStatus.COMPLETED);
  assert.deepEqual(done.inventory, accepted.inventory);
});

test('um recado não gasta o capítulo do dia', () => {
  const state = hearChapter(on(3, { quests: { [QuestId.TABLE]: QuestStatus.ACTIVE } }), ChapterId.CORA_INVITE);
  assert.equal(findNextChapter(state, NpcId.CORA).id, ChapterId.CORA_LIGHT);
});

test('uma missão esperando itens não esconde outra que já pode ser entregue ou aceita', () => {
  const state = hearChapter(
    on(3, { quests: { [QuestId.SOUP]: QuestStatus.COMPLETED, [QuestId.CAKE]: QuestStatus.ACTIVE } }),
    ChapterId.AMORA_SUNDAYS,
  );
  const [first] = resolveConversation(state, NpcId.AMORA).options;
  assert.deepEqual(first.action, { type: ConversationAction.ACCEPT_QUEST, questId: QuestId.TABLE });
});
