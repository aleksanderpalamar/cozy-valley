import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  Charisma,
  Karma,
  Reputation,
  measureReputation,
  resolveCharisma,
  resolveKarma,
  resolveReputation,
} from '../src/domain/bondLevels.js';
import { apologize, respondToScene, shareScene } from '../src/domain/bonding.js';
import { answerScene, canApologize, findNextScene, findWound, mendScene } from '../src/domain/bonds.js';
import { ConversationAction, resolveConversation } from '../src/domain/conversation.js';
import { createGameState } from '../src/domain/gameState.js';
import { BOND_TALK } from '../src/domain/lore/bondTalk.js';
import { findRelations } from '../src/domain/lore/relations.js';
import { SCENES, Virtue, listScenes } from '../src/domain/lore/scenes.js';
import { ChapterId } from '../src/domain/lore/storyIds.js';
import { NPCS, NpcId } from '../src/domain/npcs.js';
import { QuestId, QuestStatus } from '../src/domain/quests.js';
import { hearChapter } from '../src/domain/story.js';
import { atTime } from '../src/domain/time/timeConfig.js';

const npcIds = Object.values(NpcId);
const on = (day, changes = {}) => ({
  ...createGameState(),
  metNpcs: npcIds,
  clock: { day, minutes: atTime(10) },
  ...changes,
});
const atDay = (state, day) => ({ ...state, clock: { ...state.clock, day } });
const kindOf = (scene) => Object.keys(scene.answers).find((virtue) => virtue !== Virtue.HASTE);
const actionsOf = ({ options }) => options.map(({ action }) => action.type);
const liveAll = (state, npcId, answerOf = kindOf) =>
  listScenes(npcId).reduce(
    (current, scene) => answerScene(atDay(current, current.clock.day + 1), scene.id, answerOf(scene)),
    state,
  );

test('cada morador tem cenas com gentilezas diferentes e um tropeço possível', () => {
  npcIds.forEach((npcId) => {
    const scenes = listScenes(npcId);
    assert.equal(scenes.length, 3, npcId);
    const virtues = new Set(scenes.flatMap(({ answers }) => Object.keys(answers)));
    assert.deepEqual([...virtues].sort(), Object.values(Virtue).sort(), npcId);
    scenes.forEach(({ id, text, hint, forgiveness, answers }) => {
      assert.equal(Object.keys(answers).length, 3, id);
      assert.ok(Object.hasOwn(answers, Virtue.HASTE), id);
      [text, hint, forgiveness].forEach((entry) => assert.ok(entry, id));
    });
    ['hurt', 'friend', 'dear'].forEach((key) => assert.ok(BOND_TALK[npcId][key], `${npcId} ${key}`));
  });
});

test('nenhum texto se repete, e cada morador só cita quem conhece', () => {
  const textsOf = (npcId) => [
    ...Object.values(BOND_TALK[npcId]),
    ...listScenes(npcId).flatMap(({ text, forgiveness, answers }) => [
      text,
      forgiveness,
      ...Object.values(answers).map(({ reply }) => reply),
    ]),
  ];
  const texts = npcIds.flatMap(textsOf);
  assert.equal(new Set(texts).size, texts.length);
  npcIds.forEach((npcId) => {
    const known = [npcId, ...findRelations(npcId).map((relation) => relation.npcId)];
    npcIds
      .filter((other) => !known.includes(other))
      .forEach((other) => {
        const name = new RegExp(`\\b${NPCS[other].name.replace('Dona ', '')}(?![a-zà-ú])`);
        textsOf(npcId).forEach((text) => assert.doesNotMatch(text, name, `${npcId}: ${text}`));
      });
    textsOf(npcId).forEach((text) => {
      assert.ok(text.length <= 330, text);
      assert.doesNotMatch(text, /Vésper|Ano Seco|badalo/);
    });
  });
});

test('há uma cena por dia, sem prazo e só com quem você já conhece', () => {
  assert.equal(findNextScene(on(1), NpcId.CORA), null);
  assert.equal(findNextScene(on(2, { metNpcs: [] }), NpcId.CORA), null);
  const [first, second] = listScenes(NpcId.CORA);
  assert.equal(findNextScene(on(90), NpcId.CORA), first);
  const answered = answerScene(on(2), first.id, kindOf(first));
  assert.equal(findNextScene(answered, NpcId.CORA), null);
  assert.equal(findNextScene(atDay(answered, 60), NpcId.CORA), second);
  assert.equal(answerScene(answered, first.id, Virtue.HASTE), answered);
  assert.equal(answerScene(answered, second.id, 'inventado'), answered);
});

test('a reputação nasce do que vocês viveram e não diminui com o tempo', () => {
  const start = on(2);
  assert.equal(resolveReputation(start, NpcId.AMORA), Reputation.ACQUAINTANCE);
  const heard = hearChapter(start, ChapterId.AMORA_STANDING);
  const helped = { ...heard, quests: { [QuestId.SOUP]: QuestStatus.COMPLETED } };
  assert.ok(measureReputation(helped, NpcId.AMORA) > measureReputation(heard, NpcId.AMORA));
  assert.equal(measureReputation(helped, NpcId.BENTO), 0);
  assert.equal(measureReputation(atDay(helped, 500), NpcId.AMORA), measureReputation(helped, NpcId.AMORA));
});

test('toda amizade pode chegar ao laço mais forte, mesmo de quem não dá missões', () => {
  npcIds.forEach((npcId) => {
    const chapters = Object.values(ChapterId).filter((id) => id.startsWith(`${npcId}-`));
    const state = chapters.reduce(hearChapter, liveAll(on(2), npcId));
    assert.equal(resolveReputation(state, npcId), Reputation.DEAR, npcId);
  });
});

test('um tropeço magoa, não tira reputação e pode ser reparado no dia seguinte', () => {
  const [scene, next] = listScenes(NpcId.BREU);
  const before = on(2);
  const hurt = answerScene(before, scene.id, Virtue.HASTE);
  assert.equal(findWound(hurt, NpcId.BREU), scene);
  assert.equal(resolveKarma(hurt, NpcId.BREU), Karma.KNOT);
  assert.equal(measureReputation(hurt, NpcId.BREU), measureReputation(before, NpcId.BREU));
  assert.equal(canApologize(hurt, NpcId.BREU), false);
  assert.equal(mendScene(hurt, scene.id), hurt);

  const tomorrow = atDay(hurt, 3);
  assert.equal(findNextScene(tomorrow, NpcId.BREU), null);
  const mended = mendScene(tomorrow, scene.id);
  assert.equal(findWound(mended, NpcId.BREU), null);
  assert.equal(resolveKarma(mended, NpcId.BREU), Karma.SEEDS);
  assert.ok(measureReputation(mended, NpcId.BREU) > measureReputation(before, NpcId.BREU));
  assert.equal(mendScene(mended, scene.id), mended);
  assert.equal(findNextScene(atDay(mended, 4), NpcId.BREU), next);
});

test('o karma é de cada personagem e floresce quando tudo foi cuidado', () => {
  const state = liveAll(on(2), NpcId.PINGO);
  assert.equal(resolveKarma(state, NpcId.PINGO), Karma.BLOOM);
  assert.equal(resolveKarma(state, NpcId.CORA), Karma.BLANK);
});

test('errar tudo e voltar atrás leva ao mesmo laço que acertar', () => {
  const clumsy = listScenes(NpcId.NILO).reduce((state, { id }) => {
    const hurt = answerScene(atDay(state, state.clock.day + 1), id, Virtue.HASTE);
    return mendScene(atDay(hurt, hurt.clock.day + 1), id);
  }, on(2));
  const careful = liveAll(on(2), NpcId.NILO);
  assert.equal(resolveKarma(clumsy, NpcId.NILO), Karma.BLOOM);
  assert.equal(measureReputation(clumsy, NpcId.NILO), measureReputation(careful, NpcId.NILO));
});

test('o carisma cresce praticando e deixa perceber o que o outro sente', () => {
  const start = on(2);
  assert.equal(resolveCharisma(start), Charisma.NEWCOMER);
  const [scene] = listScenes(NpcId.CELINA);
  assert.doesNotMatch(shareScene(start, scene.id).text, new RegExp(scene.hint));
  const practiced = [NpcId.TICO, NpcId.PINGO].reduce((state, npcId) => liveAll(state, npcId), start);
  assert.equal(resolveCharisma(practiced), Charisma.COMPANION);
  assert.ok(shareScene(practiced, scene.id).text.includes(scene.hint));
  assert.equal(resolveCharisma(npcIds.reduce((state, npcId) => liveAll(state, npcId), start)), Charisma.HEART);
});

test('com mais carisma, dá para pedir desculpas no mesmo dia', () => {
  const others = [NpcId.TICO, NpcId.PINGO, NpcId.CORA, NpcId.AMORA];
  const practiced = others.reduce((state, npcId) => liveAll(state, npcId), on(2));
  assert.equal(resolveCharisma(practiced), Charisma.SHOULDER);
  const [scene] = listScenes(NpcId.NILO);
  assert.equal(canApologize(answerScene(practiced, scene.id, Virtue.HASTE), NpcId.NILO), true);
});

test('na conversa, a cena pode ficar para depois, e o pedido de desculpas toma o lugar dela', () => {
  const [scene] = listScenes(NpcId.JASMIM);
  assert.ok(actionsOf(resolveConversation(on(2), NpcId.JASMIM)).includes(ConversationAction.SHARE));
  const shared = shareScene(on(2), scene.id);
  assert.equal(shared.options[shared.selected].action.type, ConversationAction.CLOSE);
  assert.equal(shared.options.length, 4);

  const hurt = respondToScene(on(2), scene.id, Virtue.HASTE);
  assert.equal(hurt.text, scene.answers[Virtue.HASTE].reply);
  const sameDay = resolveConversation(hurt.state, NpcId.JASMIM);
  assert.equal(sameDay.text, BOND_TALK[NpcId.JASMIM].hurt);
  [ConversationAction.SHARE, ConversationAction.APOLOGIZE].forEach((type) =>
    assert.equal(actionsOf(sameDay).includes(type), false),
  );
  assert.ok(actionsOf(sameDay).includes(ConversationAction.ASK));

  const tomorrow = atDay(hurt.state, 3);
  assert.ok(actionsOf(resolveConversation(tomorrow, NpcId.JASMIM)).includes(ConversationAction.APOLOGIZE));
  const mended = apologize(tomorrow, scene.id);
  assert.equal(mended.text, scene.forgiveness);
  assert.notEqual(resolveConversation(mended.state, NpcId.JASMIM).text, BOND_TALK[NpcId.JASMIM].hurt);
});

test('mágoa não fecha a loja, não esconde missão nem muda preço', () => {
  const [scene] = listScenes(NpcId.BENTO);
  const hurt = answerScene(on(2), scene.id, Virtue.HASTE);
  assert.ok(actionsOf(resolveConversation(hurt, NpcId.BENTO)).includes(ConversationAction.OPEN_SHOP));
  const [amoraScene] = listScenes(NpcId.AMORA);
  const amora = resolveConversation(answerScene(on(2), amoraScene.id, Virtue.HASTE), NpcId.AMORA);
  assert.ok(actionsOf(amora).includes(ConversationAction.ACCEPT_QUEST));
  assert.deepEqual(hurt.economy, on(2).economy);
});

test('as cenas não rendem moedas, itens nem energia', () => {
  const start = on(2);
  const state = npcIds.reduce((current, npcId) => liveAll(current, npcId), start);
  assert.deepEqual([state.inventory, state.economy, state.stamina], [start.inventory, start.economy, start.stamina]);
  assert.equal(Object.keys(state.bonds.answers).length, Object.keys(SCENES).length);
});
