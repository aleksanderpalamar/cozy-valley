import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createInstall } from '../src/install/createInstall.js';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Version/18.5 Safari/604.1';

const createScenario = ({ userAgent = '', isSecure = true, isEnabled = true, standalone } = {}) => {
  const button = { hidden: true };
  const display = Object.assign(new EventTarget(), { matches: false });
  const page = Object.assign(new EventTarget(), {
    isSecureContext: isSecure,
    navigator: { userAgent, maxTouchPoints: 5, standalone },
    matchMedia: () => display,
  });
  const asked = [];
  const dialog = { ask: async ({ title }) => asked.push(title) };
  createInstall({ page, button, dialog, isEnabled });
  return { page, button, asked };
};

const offerInstall = (page) => {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompts: 0,
    prompt: async () => void (event.prompts += 1),
  });
  page.dispatchEvent(event);
  return event;
};

test('guarda o convite do navegador e só o usa no toque do botão', async () => {
  const { page, button } = createScenario();
  const event = offerInstall(page);
  assert.equal(event.defaultPrevented, true);
  assert.equal(button.hidden, false);
  await button.onclick();
  assert.equal(event.prompts, 1);
  assert.equal(button.hidden, true);
});

test('no iPhone, o botão explica o caminho manual e continua disponível', async () => {
  const { button, asked } = createScenario({ userAgent: IPHONE });
  assert.equal(button.hidden, false);
  await button.onclick();
  assert.deepEqual(asked, ['Instalar Cozy Valley']);
  assert.equal(button.hidden, false);
});

test('aberto pela Tela de Início do iPhone, o botão não aparece', () => {
  assert.equal(createScenario({ userAgent: IPHONE, standalone: true }).button.hidden, true);
});

test('sem HTTPS ou em desenvolvimento, nada é oferecido', () => {
  [{ isSecure: false }, { isEnabled: false }].forEach((limits) => {
    const { page, button } = createScenario({ userAgent: IPHONE, ...limits });
    const event = offerInstall(page);
    assert.equal(button.hidden, true);
    assert.equal(event.defaultPrevented, false);
  });
});
