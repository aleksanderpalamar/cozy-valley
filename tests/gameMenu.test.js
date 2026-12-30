import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeSound } from '../src/audio/soundMessages.js';
import { ControlsMode } from '../src/controls/controlsPreference.js';
import { MenuChoice, TITLE_SETTINGS, adaptNotice, describeControls } from '../src/controls/controlsMessages.js';
import { EffectsMode, createVisualEffects } from '../src/effects/visualEffects.js';
import { createGameMenu } from '../src/controls/gameMenu.js';
import { Notice } from '../src/saves/saveMessages.js';

const createScene = (answers, { leaves = true } = {}) => {
  const asked = [];
  const controls = {
    mode: ControlsMode.AUTO,
    setMode(mode) {
      controls.mode = mode;
    },
  };
  const effects = createVisualEffects(() => ({ getItem: () => null, setItem: () => {} }));
  const scene = { asked, controls, effects, departures: 0, saveVisits: 0 };
  const dialog = {
    async ask({ title }) {
      asked.push(title);
      return answers.shift() ?? null;
    },
  };
  dialog.askSound = dialog.ask;
  const leaveGame = async () => {
    scene.departures += 1;
    return !leaves;
  };
  const openSaves = async () => {
    scene.saveVisits += 1;
  };
  scene.menu = createGameMenu({ dialog, controls, effects, sound: {}, openSaves, leaveGame });
  return scene;
};

test('escolher o modo dos controles volta para o menu da partida', async () => {
  const scene = createScene([MenuChoice.CONTROLS, ControlsMode.KEYS, MenuChoice.CLOSE]);
  await scene.menu.open();
  assert.equal(scene.controls.mode, ControlsMode.KEYS);
  assert.deepEqual(scene.asked, ['Configurações', 'Controles de toque', 'Configurações']);
});

test('voltar ou fechar a escolha dos controles não muda o modo', async () => {
  const scene = createScene([MenuChoice.CONTROLS, MenuChoice.CLOSE, MenuChoice.CONTROLS]);
  await scene.menu.openFromTitle();
  assert.equal(scene.controls.mode, ControlsMode.AUTO);
});

test('no menu inicial, os controles ficam dentro de Configurações', async () => {
  const scene = createScene([MenuChoice.CONTROLS, ControlsMode.TOUCH, MenuChoice.CLOSE]);
  await scene.menu.openFromTitle();
  assert.equal(scene.controls.mode, ControlsMode.TOUCH);
  assert.deepEqual(scene.asked, ['Configurações', 'Controles de toque', 'Configurações']);
});

test('as Configurações do menu inicial só trazem o que vale fora da partida', () => {
  assert.deepEqual(TITLE_SETTINGS.options.map(({ choice }) => choice), [
    MenuChoice.CONTROLS,
    MenuChoice.APPEARANCE,
    MenuChoice.EFFECTS,
    MenuChoice.SOUND,
    MenuChoice.CLOSE,
  ]);
});

test('os efeitos visuais podem ser reduzidos pelo menu da partida', async () => {
  const scene = createScene([MenuChoice.EFFECTS, EffectsMode.REDUCED, MenuChoice.EFFECTS, null, MenuChoice.CLOSE]);
  await scene.menu.open();
  assert.equal(scene.effects.isReduced, true);
  assert.deepEqual(scene.asked, ['Configurações', 'Efeitos visuais', 'Configurações', 'Efeitos visuais', 'Configurações']);
});

test('os volumes ficam no menu da partida, sem créditos na tela', async () => {
  const scene = createScene([MenuChoice.SOUND, MenuChoice.CLOSE, MenuChoice.CLOSE]);
  await scene.menu.open();
  assert.deepEqual(scene.asked, ['Configurações', 'Som', 'Configurações']);
  assert.doesNotMatch(JSON.stringify(describeSound({}, MenuChoice.CLOSE)), /Vivaldi|gallica/i);
});

test('Salvar fica no menu e, ao terminar, volta direto ao jogo', async () => {
  const scene = createScene([MenuChoice.SAVE]);
  await scene.menu.open();
  assert.equal(scene.saveVisits, 1);
  assert.deepEqual(scene.asked, ['Configurações']);
});

test('ir para o menu inicial encerra o menu da partida', async () => {
  const scene = createScene([MenuChoice.TITLE]);
  await scene.menu.open();
  assert.equal(scene.departures, 1);
  assert.deepEqual(scene.asked, ['Configurações']);
});

test('dois toques rápidos abrem um menu só', async () => {
  const scene = createScene([MenuChoice.CLOSE]);
  await Promise.all([scene.menu.open(), scene.menu.open()]);
  assert.deepEqual(scene.asked, ['Configurações']);
});

test('a escolha atual dos controles aparece marcada', () => {
  const marked = describeControls(ControlsMode.TOUCH).options.filter(({ label }) => label.startsWith('✔'));
  assert.deepEqual(marked.map(({ choice }) => choice), [ControlsMode.TOUCH]);
});

test('a dica inicial fala de toque só quando os controles de toque estão ativos', () => {
  assert.equal(adaptNotice(Notice.CONTROLS, false), Notice.CONTROLS);
  assert.match(adaptNotice(Notice.CONTROLS, true), /Direcional/);
  assert.equal(adaptNotice('Outro aviso', true), 'Outro aviso');
});

test('Atualizações só aparece quando o jogo pode ser atualizado', async () => {
  let visits = 0;
  const contents = [];
  const choices = [MenuChoice.UPDATES, MenuChoice.CLOSE];
  const dialog = {
    async ask(content) {
      contents.push(content.options.map(({ choice }) => choice));
      return choices.shift() ?? null;
    },
  };
  await createGameMenu({ dialog, openUpdates: async () => void (visits += 1) }).openFromTitle();
  assert.equal(visits, 1);
  assert.equal(contents.length, 2);
  assert.equal(contents[0].indexOf(MenuChoice.UPDATES), contents[0].indexOf(MenuChoice.SOUND) + 1);
  await createGameMenu({ dialog }).openFromTitle();
  assert.equal(contents.at(-1).includes(MenuChoice.UPDATES), false);
});
