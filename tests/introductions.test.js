import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { NPC_LINES, QUEST_LINES } from '../src/domain/dialogueLines.js';
import { INTRODUCTION_LINES } from '../src/domain/lore/introductionLines.js';
import { CIRCLE_LINES } from '../src/domain/lore/circleLines.js';
import { STORY_LINES } from '../src/domain/lore/storyLines.js';
import { NpcId } from '../src/domain/npcs.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { createGameStore } from '../src/gameStore.js';
import { createVillageSession } from '../src/village/villageSession.js';
import { QUESTS } from '../src/domain/quests.js';

const EVERYONE = Object.values(NpcId);
const GENDERED = /\b(querid[ao]|menin[ao]|moç[ao]|net[ao]|bem-vind[ao]|amig[ao]|ela|dela|ele|dele|elu|delu)\b/i;

const setUp = () => {
  const protagonist = createProtagonist({ name: 'Lua' });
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
    assert.doesNotMatch(NPC_LINES[npcId].intro.replace(/dele\b|ele cuida/g, ''), GENDERED, npcId);
  });
});

test('a apresentação pede só o nome, e a conversa segue', () => {
  const { session, labels, pick, panel, store } = setUp();
  session.talk(NpcId.AMORA);
  assert.deepEqual(labels(), ['Meu nome é Lua.']);
  pick(/Lua/);
  assert.match(panel().text, /Lua/);
  assert.deepEqual(store.state.metNpcs, [NpcId.AMORA]);
  pick(/Continuar/);
  assert.equal(labels().at(-1), 'Até logo');
  assert.doesNotMatch(labels().join(), /sobre mim|pronomes/i);
});

test('sair antes de se apresentar deixa tudo como estava', () => {
  const { session, store } = setUp();
  session.talk(NpcId.NILO);
  session.close();
  assert.deepEqual(store.state.metNpcs, []);
});

test('cada morador recebe pelo nome e volta a usá-lo no dia a dia, nas missões e nos acontecimentos', () => {
  EVERYONE.forEach((npcId) => {
    assert.match(INTRODUCTION_LINES[npcId], /\{nome\}/, npcId);
    assert.ok(CIRCLE_LINES[npcId].length > 0, npcId);
    assert.match(JSON.stringify(STORY_LINES[npcId]), /\{nome\}/, npcId);
  });
  Object.keys(QUEST_LINES).forEach((questId) =>
    assert.match(JSON.stringify(QUEST_LINES[questId]), /\{nome\}/, `${questId} ${QUESTS[questId].giver}`),
  );
});
