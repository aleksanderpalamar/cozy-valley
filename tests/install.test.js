import assert from 'node:assert/strict';
import { test } from 'node:test';
import { InstallGuide, resolveInstallGuide } from '../src/install/installGuide.js';
import { INSTALL_GUIDES } from '../src/install/installMessages.js';
import { InstallOption, createInstallState } from '../src/install/installState.js';

const UserAgent = Object.freeze({
  IPHONE: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  IPHONE_CHROME: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1',
  MAC_SAFARI: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15',
  MAC_CHROME: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
  ANDROID_FIREFOX: 'Mozilla/5.0 (Android 15; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0',
  ANDROID_CHROME: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36',
  LINUX_FIREFOX: 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0',
});

const guideFor = (userAgent, maxTouchPoints = 0) => resolveInstallGuide({ userAgent, maxTouchPoints });

test('cada plataforma sem instalação direta recebe a orientação dela', () => {
  assert.equal(guideFor(UserAgent.IPHONE, 5), InstallGuide.IOS);
  assert.equal(guideFor(UserAgent.IPHONE_CHROME, 5), InstallGuide.IOS);
  assert.equal(guideFor(UserAgent.MAC_SAFARI), InstallGuide.MAC_SAFARI);
  assert.equal(guideFor(UserAgent.ANDROID_FIREFOX, 5), InstallGuide.ANDROID_FIREFOX);
});

test('um iPad que se apresenta como Mac é reconhecido pela tela de toque', () => {
  assert.equal(guideFor(UserAgent.MAC_SAFARI, 5), InstallGuide.IOS);
});

test('sem um caminho conhecido, não inventa orientação', () => {
  assert.equal(guideFor(UserAgent.ANDROID_CHROME, 5), null);
  assert.equal(guideFor(UserAgent.MAC_CHROME), null);
  assert.equal(guideFor(UserAgent.LINUX_FIREFOX), null);
});

test('onde o aplicativo guarda os saves à parte, a orientação fala do backup', () => {
  [InstallGuide.IOS, InstallGuide.MAC_SAFARI].forEach((guide) =>
    assert.match(INSTALL_GUIDES[guide].text, /backup/),
  );
  assert.match(INSTALL_GUIDES[InstallGuide.IOS].text, /Adicionar à Tela de Início/);
});

const createOffer = (outcome = 'accepted') => {
  const offer = {
    prompts: 0,
    async prompt() {
      offer.prompts += 1;
      return { outcome };
    },
  };
  return offer;
};

const setUp = (options) => {
  const state = createInstallState({ isStandalone: false, guide: null, ...options });
  const changes = [];
  state.onChange((option) => changes.push(option));
  return { state, changes };
};

test('sem convite do navegador nem orientação, a opção não aparece', () => {
  assert.equal(setUp().state.option, InstallOption.NONE);
});

test('o convite do navegador só é mostrado quando a pessoa pede', async () => {
  const { state, changes } = setUp();
  const offer = createOffer();
  state.noteOffer(offer);
  assert.equal(state.option, InstallOption.PROMPT);
  assert.equal(offer.prompts, 0);
  await state.acceptOffer();
  assert.equal(offer.prompts, 1);
  assert.deepEqual(changes, [InstallOption.PROMPT, InstallOption.NONE]);
});

test('cancelar não insiste: cada convite vale uma vez e só outro traz a opção de volta', async () => {
  const { state } = setUp();
  const offer = createOffer('dismissed');
  state.noteOffer(offer);
  await Promise.all([state.acceptOffer(), state.acceptOffer()]);
  assert.equal(offer.prompts, 1);
  assert.equal(state.option, InstallOption.NONE);
  state.noteOffer(createOffer());
  assert.equal(state.option, InstallOption.PROMPT);
});

test('uma falha do navegador ao instalar não derruba o menu', async () => {
  const { state } = setUp();
  state.noteOffer({ prompt: () => Promise.reject(new Error('recusado')) });
  assert.equal(await state.acceptOffer(), false);
  assert.equal(state.option, InstallOption.NONE);
});

test('com o jogo instalado ou aberto como aplicativo, a opção some', () => {
  const installed = setUp({ guide: InstallGuide.IOS });
  assert.equal(installed.state.option, InstallOption.GUIDE);
  installed.state.noteInstalled();
  assert.equal(installed.state.option, InstallOption.NONE);

  const standalone = setUp({ isStandalone: true, guide: InstallGuide.IOS });
  standalone.state.noteOffer(createOffer());
  assert.equal(standalone.state.option, InstallOption.NONE);
});

test('a aba que vira janela de aplicativo esconde a opção na hora', () => {
  const { state, changes } = setUp();
  state.noteOffer(createOffer());
  state.noteDisplay(true);
  assert.deepEqual(changes, [InstallOption.PROMPT, InstallOption.NONE]);
});
