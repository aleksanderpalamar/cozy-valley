import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ConversationAction, resolveConversation } from '../src/domain/conversation.js';
import { Topic } from '../src/domain/acquaintance.js';
import { createGameState } from '../src/domain/gameState.js';
import { NPC_LINES, QUEST_LINES } from '../src/domain/dialogueLines.js';
import { INTRODUCTION_LINES } from '../src/domain/lore/introductionLines.js';
import { CIRCLE_LINES } from '../src/domain/lore/circleLines.js';
import { STORY_LINES } from '../src/domain/lore/storyLines.js';
import { NpcId } from '../src/domain/npcs.js';
import { GENDERS, Gender } from '../src/domain/protagonist/gender.js';
import { PronounKind, createPronouns } from '../src/domain/protagonist/pronouns.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { createGameStore } from '../src/gameStore.js';
import { readAcquaintances } from '../src/exploration/notebook.js';
import { createVillageSession } from '../src/village/villageSession.js';
import { QUESTS } from '../src/domain/quests.js';

const EVERYONE = Object.values(NpcId);
const GENDERED = /\b(querid[ao]|menin[ao]|moç[ao]|net[ao]|bem-vind[ao]|amig[ao]|ela|dela|ele|dele|elu|delu)\b/i;

const setUp = (details = {}) => {
  const protagonist = createProtagonist({
    name: 'Lua',
    gender: Gender.WOMAN,
    pronouns: createPronouns(PronounKind.THEY),
    ...details,
  });
  const store = createGameStore(createGameState({ protagonist }));
  const panels = [];
  const session = createVillageSession({
    store,
    presenter: { renderPanel: (panel) => panels.push(panel), showFacts() {}, showBondChange() {} },
  });
  const panel = () => panels.at(-1);
  const labels = () => panel().options.map(({ label }) => label);
  const pick = (pattern) => {
    const index = labels().findIndex((label) => pattern.test(label));
    assert.notEqual(index, -1, `${pattern} em ${labels()}`);
    session.choose(index);
  };
  return { store, session, panel, labels, pick };
};

test('a primeira fala não sabe o nome nem supõe nada sobre quem chegou', () => {
  EVERYONE.forEach((npcId) => {
    const { session, panel } = setUp();
    session.talk(npcId);
    assert.doesNotMatch(panel().text, /Lua|[{}]/, npcId);
    assert.doesNotMatch(NPC_LINES[npcId].intro.replace(/\{folhinha\?[^{}]*\}|dele\b|ele cuida/g, ''), GENDERED, npcId);
  });
});

test('dá para dizer só o nome, ou o nome com os pronomes', () => {
  const { session, labels, pick, panel, store } = setUp();
  session.talk(NpcId.AMORA);
  assert.deepEqual(labels(), ['Meu nome é Lua.', 'Meu nome é Lua. Meus pronomes são elu/delu.']);
  pick(/nome é Lua\.$/);
  assert.match(panel().text, /Lua/);
  assert.deepEqual(store.state.confidences, {});

  session.talk(NpcId.CORA);
  pick(/elu\/delu/);
  assert.ok(panel().text.length > 0);
  assert.deepEqual(store.state.metNpcs, [NpcId.AMORA, NpcId.CORA]);
  assert.deepEqual(store.state.confidences, { [NpcId.CORA]: [Topic.PRONOUNS] });
  pick(/Continuar/);
  assert.ok(labels().includes('Até logo'));
});

test('quem prefere não informar só vê a opção do nome, sem cobrança', () => {
  const { session, labels, pick } = setUp({ pronouns: undefined, gender: undefined });
  session.talk(NpcId.TICO);
  assert.deepEqual(labels(), ['Meu nome é Lua.']);
  pick(/Lua/);
  pick(/Continuar/);
  assert.equal(labels().some((label) => /sobre mim/i.test(label)), false);
});

test('sair antes de se apresentar deixa tudo como estava', () => {
  const { session, store } = setUp();
  session.talk(NpcId.NILO);
  session.close();
  assert.deepEqual([store.state.metNpcs, store.state.confidences], [[], {}]);
});

test('depois, dá para contar mais a cada morador, no próprio tempo', () => {
  const { session, labels, pick, panel, store } = setUp();
  session.talk(NpcId.BREU);
  pick(/nome é Lua\.$/);
  pick(/Continuar/);
  pick(/Falar sobre mim/);
  assert.match(panel().text, /Breu.*nome/s);
  assert.deepEqual(labels(), ['Meus pronomes são elu/delu.', 'Sou mulher.', 'Voltar', 'Até logo']);
  pick(/mulher/);
  assert.equal(panel().text, INTRODUCTION_LINES[NpcId.BREU].gender);
  pick(/Voltar/);
  pick(/Falar sobre mim/);
  assert.deepEqual(labels(), ['Meus pronomes são elu/delu.', 'Voltar', 'Até logo']);
  pick(/pronomes/);
  pick(/Voltar/);
  assert.equal(labels().includes('Falar sobre mim'), false);
  assert.deepEqual(store.state.confidences, { [NpcId.BREU]: [Topic.GENDER, Topic.PRONOUNS] });
});

test('a acolhida é a mesma para toda identidade, e só de cada morador', () => {
  const replies = GENDERS.filter((gender) => gender !== Gender.UNDISCLOSED).map((gender) => {
    const { session, pick, panel } = setUp({ gender });
    session.talk(NpcId.PINGO);
    pick(/nome é Lua\.$/);
    pick(/Continuar/);
    pick(/Falar sobre mim/);
    pick(/^Sou /);
    return panel().text;
  });
  assert.equal(new Set(replies).size, 1);
  ['welcome', 'pronouns', 'gender'].forEach((part) =>
    assert.equal(new Set(EVERYONE.map((npcId) => INTRODUCTION_LINES[npcId][part])).size, EVERYONE.length),
  );
});

test('cada morador recebe pelo nome e volta a usá-lo no dia a dia, nas missões e nos acontecimentos', () => {
  EVERYONE.forEach((npcId) => {
    assert.match(INTRODUCTION_LINES[npcId].welcome, /\{nome\}/, npcId);
    assert.ok(CIRCLE_LINES[npcId].length > 0, npcId);
    assert.match(JSON.stringify(STORY_LINES[npcId]), /\{nome\}/, npcId);
  });
  Object.keys(QUEST_LINES).forEach((questId) =>
    assert.match(JSON.stringify(QUEST_LINES[questId]), /\{nome\}/, `${questId} ${QUESTS[questId].giver}`),
  );
});

test('a conversa depois da apresentação oferece o assunto sem travar as outras opções', () => {
  const state = { ...createGameState({ protagonist: createProtagonist({ gender: Gender.MAN }) }), metNpcs: [NpcId.BENTO] };
  const types = resolveConversation(state, NpcId.BENTO).options.map(({ action }) => action.type);
  assert.ok(types.includes(ConversationAction.OPEN_SHOP));
  assert.ok(types.includes(ConversationAction.ABOUT_ME));
  assert.equal(types.at(-1), ConversationAction.CLOSE);
});

test('o caderno mostra o que cada morador sabe, e nada além', () => {
  const { session, pick, store } = setUp();
  session.talk(NpcId.AMORA);
  pick(/elu\/delu/);
  session.talk(NpcId.CORA);
  pick(/nome é Lua\.$/);
  assert.equal(
    readAcquaintances(store.state, {}).text,
    'Dona Amora sabe: Lua, elu/delu.\nCora sabe: Lua.',
  );
});
