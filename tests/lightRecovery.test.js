import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSurface } from '../src/illumination/gl/surfaces.js';
import { createLightSwitch } from '../src/illumination/lightSwitch.js';

const COMPLETE = 1;
const REFUSED = 2;

const createGl = (status) => {
  const alive = new Set();
  const create = (kind) => () => {
    const handle = { kind };
    alive.add(handle);
    return handle;
  };
  const drop = (handle) => alive.delete(handle);
  const known = {
    FRAMEBUFFER_COMPLETE: COMPLETE,
    createTexture: create('textura'),
    createFramebuffer: create('buffer'),
    deleteTexture: drop,
    deleteFramebuffer: drop,
    checkFramebufferStatus: () => status,
    isContextLost: () => false,
  };
  const gl = new Proxy(known, { get: (target, name) => target[name] ?? (() => {}) });
  return { gl, alive };
};

const createScreen = (wanted) => {
  const screen = { wanted, shown: 'original', repaints: 0 };
  screen.lightSwitch = createLightSwitch({
    readWanted: () => screen.wanted,
    turnOn: () => {
      screen.shown = 'avançada';
      return { destroy: () => (screen.shown = 'nenhuma') };
    },
    onOriginal: () => {
      screen.shown = 'original';
      screen.repaints += 1;
    },
    onFailure: () => {},
  });
  return screen;
};

test('uma superfície recusada não deixa nada preso na placa de vídeo', () => {
  const size = { width: 4, height: 4 };
  const refused = createGl(REFUSED);
  assert.throws(() => createSurface(refused.gl, size));
  assert.equal(refused.alive.size, 0);

  const accepted = createGl(COMPLETE);
  const surface = createSurface(accepted.gl, size);
  assert.equal(accepted.alive.size, 2);
  surface.destroy();
  assert.equal(accepted.alive.size, 0);
});

test('desligar enquanto o WebGL está fora traz a iluminação original de volta', () => {
  const screen = createScreen('medium');
  screen.lightSwitch.follow();
  assert.equal(screen.shown, 'avançada');
  screen.lightSwitch.stop();
  screen.wanted = null;
  screen.lightSwitch.follow();
  screen.lightSwitch.follow();
  assert.equal(screen.shown, 'original');
  assert.equal(screen.repaints, 1);
});

test('sem mudar a escolha, a iluminação avançada volta com o WebGL', () => {
  const screen = createScreen('medium');
  screen.lightSwitch.follow();
  screen.lightSwitch.stop();
  screen.lightSwitch.follow();
  assert.equal(screen.shown, 'avançada');
});
