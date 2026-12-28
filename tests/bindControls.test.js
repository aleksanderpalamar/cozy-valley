import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InteractionKind } from '../src/domain/interaction.js';
import { bindControls } from '../src/input/bindControls.js';
import { performInteraction } from '../src/world/performInteraction.js';

const setUp = ({
  isTalking = false,
  isLeaving = false,
  isEditing = false,
  interaction = null,
} = {}) => {
  const calls = [];
  const handlers = {};
  const record = (name) => (...details) => calls.push([name, ...details]);
  const listenTo = (name) => (listener) => (handlers[name] = listener);
  bindControls(
    {
      onUse: listenTo('use'),
      onTool: listenTo('tool'),
      onSelectSlot: listenTo('slot'),
      onConfirm: listenTo('confirm'),
      onCancel: listenTo('cancel'),
      onNavigate: listenTo('navigate'),
      onTurn: listenTo('turn'),
      onBag: listenTo('bag'),
      onJournal: listenTo('journal'),
      onNextPage: listenTo('page'),
      onEat: listenTo('eat'),
      onEdit: listenTo('edit'),
    },
    {
      farming: { selectSlot: record('slot') },
      dialogs: {
        isOpen: () => isTalking,
        confirm: record('confirm'),
        navigate: record('navigate'),
        close: record('close'),
        turn: record('turn'),
        nextPage: record('page'),
      },
      gate: { isLeaving: () => isLeaving },
      bag: { toggle: record('bag') },
      journal: { toggle: record('journal') },
      editor: { perform: record('edit'), isOpen: () => isEditing },
      tools: { use: record('tool') },
      interact: () =>
        performInteraction(interaction, {
          tools: { use: record('farm') },
          village: { greet: record('greet') },
          exploration: { inspect: record('inspect'), gather: record('gather') },
          doors: { enter: ({ destination }) => record('leave')(destination) },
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

test('Esc fecha o painel aberto ou volta um passo na edição', () => {
  const talking = setUp({ isTalking: true });
  const building = setUp({ isEditing: true });
  talking.handlers.cancel();
  building.handlers.cancel();

  assert.deepEqual(talking.calls, [['close']]);
  assert.deepEqual(building.calls, [['edit', 'cancel']]);
});

test('a mochila não abre durante uma viagem', () => {
  const leaving = setUp({ isLeaving: true });
  const free = setUp();
  leaving.handlers.bag();
  free.handlers.bag();

  assert.deepEqual(leaving.calls, []);
  assert.deepEqual(free.calls, [['bag']]);
});

test('o botão de ferramenta usa o item mesmo perto de alguém, mas não com um painel aberto', () => {
  const talk = { kind: InteractionKind.TALK, npcId: 'tico' };
  const calls = [
    { interaction: talk },
    { isTalking: true },
    { isLeaving: true },
    { isEditing: true },
  ].map((situation) => {
    const context = setUp(situation);
    context.handlers.tool();
    return context.calls;
  });

  assert.deepEqual(calls, [[['tool']], [], [], []]);
});

test('durante a edição, as teclas só mexem na edição', () => {
  const { calls, handlers } = setUp({ isEditing: true });
  ['use', 'confirm', 'tool', 'bag', 'journal'].forEach((name) => handlers[name]());
  handlers.slot(3);
  handlers.edit('turn');
  assert.deepEqual(calls, [['edit', 'confirm'], ['edit', 'confirm'], ['edit', 'turn']]);
});
