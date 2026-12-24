import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitCanvas } from '../src/scenes/fitCanvas.js';

const createScale = (canvas, parent) => {
  const scale = {
    canvas,
    parentSize: { ...parent },
    refreshes: 0,
    getParentBounds() {
      scale.parentSize = { ...parent };
      return false;
    },
    refresh() {
      scale.refreshes += 1;
    },
  };
  return scale;
};

test('depois de girar o aparelho, o canvas volta a ocupar a tela mesmo se o Phaser não notar', () => {
  const scale = createScale({ width: 390, height: 844 }, { width: 844, height: 390 });
  fitCanvas(scale);
  assert.equal(scale.refreshes, 1);
});

test('sem mudança de tamanho, nada é refeito', () => {
  const scale = createScale({ width: 844, height: 390 }, { width: 844.4, height: 390.2 });
  fitCanvas(scale);
  assert.equal(scale.refreshes, 0);
});
