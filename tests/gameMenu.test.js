import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ControlsMode } from '../src/controls/controlsPreference.js';
import { MenuChoice, adaptNotice, describeControls } from '../src/controls/controlsMessages.js';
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
  const scene = { asked, controls, departures: 0 };
  const dialog = {
    async ask({ title }) {
      asked.push(title);
      return answers.shift() ?? null;
    },
  };
  const leaveGame = async () => {
    scene.departures += 1;
    return !leaves;
  };
  scene.menu = createGameMenu({ dialog, controls, leaveGame });
  return scene;
};

test('escolher o modo dos controles volta para o menu da partida', async () => {
  const scene = createScene([MenuChoice.CONTROLS, ControlsMode.KEYS, MenuChoice.CLOSE]);
  await scene.menu.open();
  assert.equal(scene.controls.mode, ControlsMode.KEYS);
  assert.deepEqual(scene.asked, ['Menu', 'Controles de toque', 'Menu']);
});

test('voltar ou fechar a escolha dos controles não muda o modo', async () => {
  const scene = createScene([MenuChoice.CLOSE]);
  await scene.menu.openControls();
  await scene.menu.openControls();
  assert.equal(scene.controls.mode, ControlsMode.AUTO);
});

test('ir para o menu inicial encerra o menu da partida', async () => {
  const scene = createScene([MenuChoice.TITLE]);
  await scene.menu.open();
  assert.equal(scene.departures, 1);
  assert.deepEqual(scene.asked, ['Menu']);
});

test('dois toques rápidos abrem um menu só', async () => {
  const scene = createScene([MenuChoice.CLOSE]);
  await Promise.all([scene.menu.open(), scene.menu.open()]);
  assert.deepEqual(scene.asked, ['Menu']);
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
