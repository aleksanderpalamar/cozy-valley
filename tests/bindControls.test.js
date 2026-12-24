import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InteractionKind } from '../src/domain/interaction.js';
import { bindControls } from '../src/input/bindControls.js';
import { performInteraction } from '../src/world/performInteraction.js';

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
      farming: { selectSlot: record('slot') },
      dialogs: {
        isOpen: () => isTalking,
        confirm: record('confirm'),
        navigate: record('navigate'),
        close: record('close'),
      },
      gate: { isLeaving: () => isLeaving },
      interact: () =>
        performInteraction(interaction, {
          farming: { use: record('farm') },
          village: { greet: record('greet') },
          exploration: { inspect: record('inspect'), gather: record('gather') },
          gate: { leaveTo: record('leave') },
        }),
    },
  );
  return { calls, handlers };
};

test('a tecla de uso cultiva, conversa, examina, coleta ou abre a porta conforme a situação', () => {
  const talk = { kind: InteractionKind.TALK, npcId: 'tico' };
  const door = { kind: InteractionKind.DOOR, destination: 'casa' };
  const mural = { kind: InteractionKind.INSPECT, pointId: 'mural' };
  const shell = { kind: InteractionKind.GATHER, spotId: 'beach:1,1' };
  const situations = [
    {},
    { interaction: talk },
    { interaction: talk, isTalking: true },
    { interaction: door },
    { interaction: door, isLeaving: true },
    { interaction: mural },
    { interaction: shell },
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
    [['inspect', 'mural']],
    [['gather', shell]],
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
