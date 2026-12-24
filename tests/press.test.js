import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onPress, onTap } from '../src/hud/press.js';

const setUp = (bind) => {
  const element = new EventTarget();
  let count = 0;
  bind(element, () => {
    count += 1;
  });
  const send = (type, details = {}) => {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, { pointerId: 1, clientX: 10, clientY: 10, button: 0, ...details });
    element.dispatchEvent(event);
    return event;
  };
  return { send, count: () => count };
};

test('um botão imediato age ao encostar e ignora os eventos repetidos do navegador', () => {
  const { send, count } = setUp(onPress);
  send('pointerdown');
  send('pointerup');
  const touchEnd = send('touchend');
  send('mousedown');
  send('mouseup');
  send('click');

  assert.equal(count(), 1);
  assert.equal(touchEnd.defaultPrevented, true);
});

test('um botão de lista age ao soltar, uma única vez', () => {
  const { send, count } = setUp(onTap);
  send('pointerdown');
  assert.equal(count(), 0);
  send('pointerup', { clientX: 14 });
  send('mouseup');
  send('click');

  assert.equal(count(), 1);
});

test('rolar a lista não escolhe nada', () => {
  const dragged = setUp(onTap);
  dragged.send('pointerdown');
  dragged.send('pointerup', { clientY: 60 });
  const cancelled = setUp(onTap);
  cancelled.send('pointerdown');
  cancelled.send('pointercancel');
  cancelled.send('pointerup');

  assert.equal(dragged.count(), 0);
  assert.equal(cancelled.count(), 0);
});

test('soltar um dedo que não tocou o botão não conta', () => {
  const { send, count } = setUp(onTap);
  send('pointerup');
  send('pointerdown', { pointerId: 1 });
  send('pointerup', { pointerId: 2 });

  assert.equal(count(), 0);
});

test('o botão direito do mouse não aciona nada', () => {
  const press = setUp(onPress);
  press.send('pointerdown', { button: 2 });
  const tap = setUp(onTap);
  tap.send('pointerdown', { button: 2 });
  tap.send('pointerup', { button: 2 });

  assert.equal(press.count() + tap.count(), 0);
});
