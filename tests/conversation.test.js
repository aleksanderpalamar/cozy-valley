import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isMet } from '../src/domain/conditions.js';
import { ConversationAction, NpcMark, resolveConversation, resolveNpcMark } from '../src/domain/conversation.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { NpcId } from '../src/domain/npcs.js';
import { QuestId, QuestStatus, acceptQuest, completeQuest } from '../src/domain/quests.js';
import { RegionId } from '../src/domain/regions.js';
import { atTime } from '../src/domain/time/timeConfig.js';

const { AMORA, BENTO, TICO } = NpcId;
const known = () => ({ ...createGameState(), metNpcs: [AMORA, BENTO, TICO] });
const withItem = (state, itemId, quantity) => ({
  ...state,
  inventory: addItem(state.inventory, itemId, quantity).inventory,
});
const actionsOf = ({ options }) => options.map(({ action }) => action.type);
const soupActive = () => acceptQuest(known(), QuestId.SOUP).state;
const soupReady = () => withItem(soupActive(), ItemId.RADISH, 3);
const soupDone = () => completeQuest(soupReady(), QuestId.SOUP).state;

test('no primeiro encontro cada morador se apresenta com uma fala própria', () => {
  const intros = [AMORA, BENTO, TICO].map((npcId) => resolveConversation(createGameState(), npcId));

  assert.equal(new Set(intros.map(({ text }) => text)).size, 3);
  intros.forEach((intro) => assert.deepEqual(actionsOf(intro), [ConversationAction.INTRODUCE]));
});

test('a conversa muda conforme o estado da missão', () => {
  const states = [known(), soupActive(), soupReady(), soupDone()];
  const conversations = states.map((state) => resolveConversation(state, AMORA));

  assert.equal(new Set(conversations.map(({ text }) => text)).size, 4);
  assert.deepEqual(conversations.map(actionsOf), [
    [ConversationAction.ACCEPT_QUEST, ConversationAction.ASK_DAY, ConversationAction.ASK, ConversationAction.CLOSE],
    [ConversationAction.ASK_DAY, ConversationAction.ASK, ConversationAction.CLOSE],
    [ConversationAction.DELIVER_QUEST, ConversationAction.ASK_DAY, ConversationAction.ASK, ConversationAction.CLOSE],
    [ConversationAction.ASK_DAY, ConversationAction.ASK, ConversationAction.CLOSE],
  ]);
});

test('à noite os moradores têm uma fala própria da hora', () => {
  const by = (hours) => ({
    ...createGameState(),
    metNpcs: Object.values(NpcId),
    quests: Object.fromEntries(Object.values(QuestId).map((id) => [id, QuestStatus.COMPLETED])),
    clock: { day: 1, minutes: atTime(hours) },
  });
  Object.values(NpcId).forEach((npcId) =>
    assert.notEqual(
      resolveConversation(by(22), npcId).text,
      resolveConversation(by(10), npcId).text,
      npcId,
    ),
  );
});

test('uma fala pode esperar o vale ganhar alguns dias', () => {
  const on = (day) => ({ ...createGameState(), clock: { day, minutes: 0 } });
  assert.equal(isMet(on(2), { fromDay: 3 }), false);
  assert.equal(isMet(on(3), { fromDay: 3 }), true);
});

test('só o comerciante oferece a loja', () => {
  const offersShop = [AMORA, BENTO, TICO].map((npcId) =>
    actionsOf(resolveConversation(known(), npcId)).includes(ConversationAction.OPEN_SHOP),
  );

  assert.deepEqual(offersShop, [false, true, false]);
});

test('a fala do dia a dia depende do lugar e de quem está por perto', () => {
  const met = { ...createGameState(), metNpcs: [NpcId.CORA, NpcId.CELINA] };
  const hear = (npcId, scene) =>
    Array.from({ length: 12 }, (_, index) => {
      const clock = { day: index + 1, minutes: 360 };
      return resolveConversation({ ...met, clock }, npcId, scene).text;
    });
  const alone = hear(NpcId.CORA);
  const together = hear(NpcId.CORA, { companions: [NpcId.PINGO] });

  assert.ok(together.some((text) => /Pingo/.test(text) && !alone.includes(text)));
  assert.ok(hear(NpcId.CELINA, { regionId: RegionId.VILLAGE }).some((text) => /fonte/.test(text)));
});

test('uma missão de outro morador não muda a fala de quem não tem a ver com ela', () => {
  const after = { ...known(), quests: { [QuestId.NECKLACE]: QuestStatus.COMPLETED } };
  assert.equal(
    resolveConversation(after, BENTO).text,
    resolveConversation(known(), BENTO).text,
  );
});

test('a missão da lanterna só é oferecida depois da sopa', () => {
  const offers = (state) =>
    actionsOf(resolveConversation(state, TICO)).includes(ConversationAction.ACCEPT_QUEST);

  assert.equal(offers(known()), false);
  assert.equal(offers(soupDone()), true);
});

test('o indicador mostra missão disponível, pronta para entrega ou nada', () => {
  assert.deepEqual(
    [known(), soupActive(), soupReady(), soupDone()].map((state) => resolveNpcMark(state, AMORA)),
    [NpcMark.OFFER, null, NpcMark.READY, null],
  );
  assert.equal(resolveNpcMark(known(), BENTO), null);
});
