import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InteractionKind } from '../src/domain/interaction.js';
import { bindControls } from '../src/input/bindControls.js';

const setUp = ({ isTalking = false, isLeaving = false, interaction = null } = {}) => {
  const calls = [];
  const handlers = {};
  const record = (name) => (...details) => calls.push([name, ...details]);
  const listenTo = (name) => (listener) => (handlers[name] = listener);
  bindControls(
    {
      onUse: listenTo('use'),
      onSelectSlot: listenTo('slot'),
      onConfirm: listenTo('confirm'),
      onCancel: listenTo('cancel'),
      onNavigate: listenTo('navigate'),
    },
    {
      farming: { use: record('farm'), selectSlot: record('slot') },
      village: {
        isTalking: () => isTalking,
        greet: record('greet'),
        confirm: record('confirm'),
        navigate: record('navigate'),
        close: record('close'),
      },
      gate: { isLeaving: () => isLeaving, leaveTo: record('leave') },
      findInteraction: () => interaction,
    },
  );
  return { calls, handlers };
};

test('a tecla de uso cultiva, conversa, confirma ou abre a porta conforme a situação', () => {
  const talk = { kind: InteractionKind.TALK, npcId: 'tico' };
  const door = { kind: InteractionKind.DOOR, destination: 'casa' };
  const situations = [
    {},
    { interaction: talk },
    { interaction: talk, isTalking: true },
    { interaction: door },
    { interaction: door, isLeaving: true },
  ];
  const calls = situations.map((situation) => {
    const context = setUp(situation);
    context.handlers.use();
    return context.calls;
  });

  assert.deepEqual(calls, [
    [['farm']],
    [['greet', 'tico']],
    [['confirm']],
    [['leave', 'casa']],
    [],
  ]);
});

test('os números não trocam de item durante a conversa', () => {
  const talking = setUp({ isTalking: true });
  const free = setUp();
  talking.handlers.slot(2);
  free.handlers.slot(2);

  assert.deepEqual(talking.calls, []);
  assert.deepEqual(free.calls, [['slot', 2]]);
});
