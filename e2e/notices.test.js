import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { createReceiver, startService } from '../tests/support/pushScenario.js';
import { launchBrowser } from './support/browser.js';
import { asScript, installApp, replacePushService } from './support/fakePush.js';
import { startSite } from './support/site.js';
import { NEW, OLD, buildVersions } from './support/versions.js';

let versions = null;
before(async () => (versions = await buildVersions()));
after(() => versions?.remove());

const untilReady = (page) =>
  page.until('jogo guardado', () => document.querySelector('#offline').dataset.status === 'ready');

const untilWish = (page, wish) =>
  page.until(`escolha ${wish}`, (value) => localStorage.getItem('cozy-valley/update-notices') === value, wish);

const listNotices = (page) =>
  page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    return (await registration.getNotifications()).map(({ title, body }) => ({ title, body }));
  });

const openInstalled = async (t, permission = 'granted') => {
  const service = await startService(t, { live: OLD });
  const site = await startSite(t, { root: versions.root, version: OLD, service: service.base });
  const browser = await launchBrowser(t);
  const setPermission = (setting) =>
    browser.send('Browser.setPermission', { permission: { name: 'notifications' }, setting, origin: site.origin });
  await setPermission(permission);
  const receiver = createReceiver();
  const script = asScript(installApp) + asScript(replacePushService, receiver.subscription);
  const page = await browser.open(`${site.origin}/`, { script });
  await untilReady(page);
  const deliver = async (index) =>
    page.send('ServiceWorker.deliverPushMessage', {
      origin: site.origin,
      registrationId: page.registrationId(`${site.origin}/`),
      data: receiver.receive(service.pushes[index].body),
    });
  const release = async (version) => {
    site.version = version;
    await service.publish(version);
    return service.announce(version);
  };
  return { ...service, site, browser, page, script, deliver, release };
};

describe('avisos de versão nova', { concurrency: 3 }, () => {
  test('do convite ao painel: ativa, recebe um aviso só e abre a atualização', async (t) => {
    const { page, browser, site, script, pushes, deliver, release } = await openInstalled(t);
    await page.untilDialog('Avisos de versão nova');
    await page.choose('Ativar notificações');
    await untilWish(page, 'on');
    assert.equal((await release(NEW)).status, 200);
    assert.equal((await release(NEW)).status, 200);
    assert.equal(pushes.length, 1);

    await deliver(0);
    await page.untilDialog(`v${NEW}`);
    assert.deepEqual(await listNotices(page), [{
      title: 'Cozy Valley — Nova atualização disponível!',
      body: `A versão v${NEW} chegou ao vale. Abra o jogo para conhecer as novidades e atualizar quando desejar.`,
    }]);
    await page.choose('Mais tarde');
    await page.close();

    const opened = await browser.open(`${site.origin}/#atualizacao`, { script });
    await opened.untilDialog(`Resumo da ${NEW}.`);
    assert.equal(await opened.version(), `v${NEW}`);
    assert.equal(await opened.evaluate(() => location.hash), '');
    assert.deepEqual(opened.errors, []);
  });

  test('com o jogo fechado, o aviso chega mesmo assim', async (t) => {
    const { page, browser, site, script, deliver, release } = await openInstalled(t);
    await page.choose('Ativar notificações');
    await untilWish(page, 'on');
    await release(NEW);
    await page.send('Page.navigate', { url: 'about:blank' });
    await deliver(0);
    const text = await browser.open(`${site.origin}/VERSION`, { script });
    await text.until('notificação', async () =>
      (await (await navigator.serviceWorker.ready).getNotifications()).length === 1);
    await text.send('Page.navigate', { url: `${site.origin}/#atualizacao` });
    await text.untilDialog('Atualizar agora');
    assert.equal(await text.version(), `v${OLD}`);
    await text.choose('Atualizar agora');
    await text.untilVersion(`v${NEW}`);
  });

  test('negar não impede o jogo nem a atualização', async (t) => {
    const { page, pushes, release } = await openInstalled(t, 'denied');
    await page.click('#title-settings');
    await page.choose('Atualizações');
    await page.untilDialog('bloqueando as notificações');
    await page.choose('Voltar');
    await page.choose('Voltar');
    await release(NEW);
    assert.equal(pushes.length, 0);
    await page.evaluate(() => void window.dispatchEvent(new Event('online')));
    await page.untilDialog('Atualizar agora');
    await page.choose('Atualizar agora');
    await page.untilVersion(`v${NEW}`);
  });

  test('adiar não pergunta de novo, e Configurações liga e desliga', async (t) => {
    const { page, pushes, release } = await openInstalled(t);
    await page.choose('Agora não');
    await untilWish(page, 'off');
    await page.send('Page.reload');
    await untilReady(page);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    assert.equal(await page.dialog(), '');
    await page.click('#title-settings');
    await page.choose('Atualizações');
    await page.choose('Ativar notificações');
    await page.untilDialog('estão ativadas');
    await page.choose('Desativar notificações');
    await page.untilDialog('estão desativadas');
    await release(NEW);
    assert.equal(pushes.length, 0);
  });
});
