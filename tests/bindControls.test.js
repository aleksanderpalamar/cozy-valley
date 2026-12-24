import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bindControls } from '../src/input/bindControls.js';

const setUp = ({ isTalking = false, nearby = null } = {}) => {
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
        findNearby: () => nearby,
        greet: record('greet'),
        confirm: record('confirm'),
        navigate: record('navigate'),
        close: record('close'),
      },
    },
  );
  return { calls, handlers };
};

test('a tecla de uso cultiva, conversa ou confirma conforme a situação', () => {
  const situations = [{}, { nearby: 'tico' }, { nearby: 'tico', isTalking: true }];
  const calls = situations.map((situation) => {
    const context = setUp(situation);
    context.handlers.use();
    return context.calls;
  });

  assert.deepEqual(calls, [[['farm']], [['greet', 'tico']], [['confirm']]]);
});

test('os números não trocam de item durante a conversa', () => {
  const talking = setUp({ isTalking: true });
  const free = setUp();
  talking.handlers.slot(2);
  free.handlers.slot(2);

  assert.deepEqual(talking.calls, []);
  assert.deepEqual(free.calls, [['slot', 2]]);
});
