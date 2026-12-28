import assert from 'node:assert/strict';
import { test } from 'node:test';
import { enableMultiply } from '../src/scenes/canvasBlending.js';

const MULTIPLY = 2;
const PAINT_OVER = 'source-over';

const createContext = (known) => {
  let operation = PAINT_OVER;
  return {
    get globalCompositeOperation() {
      return operation;
    },
    set globalCompositeOperation(next) {
      if (known.includes(next)) operation = next;
    },
  };
};

const createRenderer = (known) => ({
  gameContext: createContext(known),
  blendModes: [PAINT_OVER, 'lighter', PAINT_OVER],
});

test('sem WebGL, o véu da noite multiplica as cores em vez de cobrir o mundo', () => {
  const renderer = createRenderer([PAINT_OVER, 'multiply']);
  enableMultiply(renderer, MULTIPLY);
  assert.deepEqual(renderer.blendModes, [PAINT_OVER, 'lighter', 'multiply']);
  assert.equal(renderer.gameContext.globalCompositeOperation, PAINT_OVER);
});

test('um navegador que não multiplica cores fica como estava', () => {
  const renderer = createRenderer([PAINT_OVER]);
  enableMultiply(renderer, MULTIPLY);
  assert.deepEqual(renderer.blendModes, [PAINT_OVER, 'lighter', PAINT_OVER]);
});

test('com WebGL nada muda', () => {
  const blendModes = [{ func: [1, 771] }, { func: [1, 772] }, { func: [774, 771] }];
  const renderer = { blendModes: [...blendModes] };
  enableMultiply(renderer, MULTIPLY);
  assert.deepEqual(renderer.blendModes, blendModes);
});
