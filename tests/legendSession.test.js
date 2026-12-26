import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { ClueId, EncounterId, LegendId } from '../src/domain/legends/legendIds.js';
import { hearAccount, seeClue } from '../src/domain/legends/folklore.js';
import { findSigns } from '../src/domain/legends/signs.js';
import { PAGES } from '../src/domain/lore/legends/pages.js';
import { NpcId } from '../src/domain/npcs.js';
import { RegionId } from '../src/domain/regionIds.js';
import { createSignNoticer, cueOfSign } from '../src/domain/soundscape/signCues.js';
import { SoundCue } from '../src/domain/soundscape/soundCues.js';
import { TapKind, resolveTap } from '../src/domain/tapTarget.js';
import { createExplorationSession } from '../src/exploration/explorationSession.js';
import { createGameStore } from '../src/gameStore.js';
import { describeTouchActions } from '../src/input/touchActions.js';
import { PointId } from '../src/domain/points.js';
import { describeClue } from '../src/legends/describeLegends.js';
import { describeLegend, listNotebookPages } from '../src/legends/legendNotes.js';
import { createLegendSession } from '../src/legends/legendSession.js';
import { createVillageSession } from '../src/village/villageSession.js';
import { describeInteraction } from '../src/world/describeInteraction.js';

const afternoon = (state) => ({ ...state, clock: { day: 1, minutes: 840 } });
const setUp = (state) => {
  const store = createGameStore(state);
  const seen = { panels: [], clues: [] };
  const session = createLegendSession({
    store,
    presenter: {
      renderPanel: (panel) => seen.panels.push(panel),
      showClue: (clueId) => seen.clues.push(clueId),
    },
  });
  const signOf = (signId, regionId = RegionId.ROAD) =>
    findSigns(store.state, regionId).find((sign) => sign.signId === signId);
  return { store, seen, session, signOf, panel: () => seen.panels.at(-1) };
};
const whirl = () => setUp(afternoon(seeClue(createGameState(), ClueId.KNOTTED_STRING)));

test('observar um sinal guarda a pista uma vez só', () => {
  const { store, seen, session, signOf } = setUp({ ...createGameState(), clock: { day: 2, minutes: 600 } });
  const sign = signOf(ClueId.FIRST_PAGE, RegionId.FARM);
  session.observe(sign);
  session.observe(sign);
  assert.deepEqual(seen.clues, [ClueId.FIRST_PAGE]);
  assert.deepEqual(store.state.folklore.clues, [ClueId.FIRST_PAGE]);
  session.confirm();
  assert.equal(session.isOpen(), false);
});

test('deixar o encontro para depois não muda nada, e ele continua lá', () => {
  const { store, session, signOf, panel } = whirl();
  const before = store.state;
  session.observe(signOf(EncounterId.WHIRLWIND));
  assert.match(panel().options.at(-1).label, /Agora não/);
  session.confirm();
  assert.equal(session.isOpen(), false);
  assert.equal(store.state, before);
  assert.ok(signOf(EncounterId.WHIRLWIND));
});

test('responder ao encontro guarda a escolha e abre a folha do caderno', () => {
  const { store, seen, session, signOf, panel } = whirl();
  session.observe(signOf(EncounterId.WHIRLWIND));
  session.choose(0);
  assert.equal(store.state.folklore.encounters[EncounterId.WHIRLWIND].answerId, 'whistle');
  assert.deepEqual(seen.clues, [ClueId.WIND_PAGE]);
  session.choose(0);
  assert.equal(panel().text, PAGES[ClueId.WIND_PAGE].text);
  assert.equal(describeClue(ClueId.WIND_PAGE), 'Folha encontrada: Folha do vento');
});

test('tecla, botão e toque na tela chegam ao mesmo sinal', () => {
  const { signOf } = whirl();
  const sign = signOf(EncounterId.WHIRLWIND);
  const position = { x: sign.x + 12, y: sign.y };
  const interaction = resolveInteraction(position, { signs: [sign] });
  assert.equal(interaction.kind, InteractionKind.SIGN);
  assert.equal(describeInteraction(interaction), 'Observar: Folhas que giram');
  const tap = resolveTap({ point: sign, position, tile: { column: 0, row: 0 }, places: { signs: [sign] }, props: [] });
  assert.equal(tap.kind, TapKind.INTERACT);
  const { primary } = describeTouchActions({ fishingPhase: null, isBuilding: false, interaction, itemId: null });
  assert.equal(primary.label, 'Observar');
});

test('a legenda aparece uma vez, e o som volta com calma e só de perto', () => {
  const { signOf } = whirl();
  const sign = signOf(EncounterId.WHIRLWIND);
  const notice = createSignNoticer();
  const near = { x: sign.x + 20, y: sign.y };
  assert.deepEqual(notice([sign], { x: sign.x + 400, y: sign.y }, 0), { caption: null, cue: null });
  assert.deepEqual(notice([sign], near, 100), { caption: sign.caption, cue: SoundCue.WHIRL });
  assert.deepEqual(notice([sign], near, 5_000), { caption: null, cue: null });
  assert.deepEqual(notice([sign], near, 20_000), { caption: null, cue: SoundCue.WHIRL });
  assert.equal(cueOfSign({ ...sign, caption: null }), null);
});

test('conversar rende um relato, avisa uma vez e abre a página da lenda no caderno', () => {
  const store = createGameStore({ ...createGameState(), metNpcs: [NpcId.TICO] });
  const seen = { panels: [], accounts: [] };
  const talk = createVillageSession({
    store,
    presenter: { renderPanel: (panel) => seen.panels.push(panel), showAccount: (id) => seen.accounts.push(id) },
  });
  const pick = (label) => {
    const { options } = seen.panels.at(-1);
    talk.choose(options.findIndex((option) => option.label === label));
  };
  talk.talk(NpcId.TICO);
  [1, 2].forEach(() => {
    pick('Conversar');
    assert.equal(seen.panels.at(-1).options.find(({ label }) => label === 'Saci-Pererê').section, 'Causos e lendas');
    pick('Saci-Pererê');
    pick('Perguntar mais');
    pick('Voltar');
  });
  assert.deepEqual(seen.accounts, ['tico-saci']);

  const panels = [];
  const notebook = createExplorationSession({
    store,
    presenter: { renderPanel: (panel) => panels.push(panel), showFind: () => {}, showMoment: () => {} },
  });
  notebook.inspect(PointId.HOME_NOTEBOOK);
  notebook.choose(panels.at(-1).options.findIndex(({ label }) => label === 'Saci-Pererê'));
  assert.match(panels.at(-1).text, /Tico conta que viveu/);
  assert.match(panels.at(-1).text, /Onde e quando/);
});

test('o caderno separa tradição de invenção e só fecha com as seis folhas', () => {
  const state = hearAccount(createGameState(), 'tico-saci');
  const entries = describeLegend(state, LegendId.SACI);
  assert.ok(entries.some((entry) => entry.startsWith('Na tradição brasileira')));
  assert.ok(entries.some((entry) => entry.startsWith('Aqui no vale (invenção deste jogo)')));
  const [first, ...rest] = Object.keys(PAGES);
  const one = seeClue(createGameState(), first);
  assert.match(listNotebookPages(one).at(-1), /1 de 6/);
  const all = rest.reduce((known, clueId) => seeClue(known, clueId), one);
  assert.equal(listNotebookPages(all).length, 7);
  assert.match(listNotebookPages(all).at(-1), /Vou ouvir/);
});
