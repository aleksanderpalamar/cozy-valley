import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConversationAction, NpcMark, resolveConversation, resolveNpcMark } from '../src/domain/conversation.js';
import { createGameState } from '../src/domain/gameState.js';
import { addItem } from '../src/domain/inventory.js';
import { ItemId } from '../src/domain/items.js';
import { NpcId } from '../src/domain/npcs.js';
import { QuestId, acceptQuest, completeQuest } from '../src/domain/quests.js';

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
  intros.forEach((intro) => assert.deepEqual(actionsOf(intro), [ConversationAction.CONTINUE]));
});

test('a conversa muda conforme o estado da missão', () => {
  const states = [known(), soupActive(), soupReady(), soupDone()];
  const conversations = states.map((state) => resolveConversation(state, AMORA));

  assert.equal(new Set(conversations.map(({ text }) => text)).size, 4);
  assert.deepEqual(conversations.map(actionsOf), [
    [ConversationAction.ACCEPT_QUEST, ConversationAction.CLOSE],
    [ConversationAction.CLOSE],
    [ConversationAction.DELIVER_QUEST, ConversationAction.CLOSE],
    [ConversationAction.CLOSE],
  ]);
});

test('só o comerciante oferece a loja', () => {
  const offersShop = [AMORA, BENTO, TICO].map((npcId) =>
    actionsOf(resolveConversation(known(), npcId)).includes(ConversationAction.OPEN_SHOP),
  );

  assert.deepEqual(offersShop, [false, true, false]);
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
