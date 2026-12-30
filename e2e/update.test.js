import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { launchBrowser } from './support/browser.js';
import { LAST_VERSION, createOlderSave, createSave, readSave, writeSave } from './support/savedGame.js';
import { startSite } from './support/site.js';
import { NEW, OLD, buildVersions } from './support/versions.js';

let versions = null;
before(async () => (versions = await buildVersions()));
after(() => versions?.remove());

const untilOffline = (page) =>
  page.until('jogo guardado', () => document.querySelector('#offline').dataset.status === 'ready');
const untilNotice = (page, status) =>
  page.until(`aviso ${status}`, (name) => document.querySelector('#offline').dataset.status === name, status);
const lookForUpdate = (page) => page.evaluate(() => void window.dispatchEvent(new Event('online')));
const untilPlaying = (page) =>
  page.until('partida aberta', () => document.querySelector('#hotbar').hidden === false);

const openOld = async (t) => {
  const browser = await launchBrowser(t);
  const site = await startSite(t, { root: versions.root, version: OLD });
  const page = await browser.open(`${site.origin}/`);
  await untilOffline(page);
  return { browser, site, page };
};

const play = async (page, save = createSave()) => {
  await writeSave(page, save);
  await page.send('Page.reload');
  await untilOffline(page);
  await page.click('#continue-game');
  await page.click('dialog[open] .slot-pick');
  await untilPlaying(page);
};

const openPanelFromSettings = async (page) => {
  await page.tap('#menu-button');
  await page.choose('Atualizações');
  await page.choose('Ver a versão nova');
  await page.untilDialog('Atualizar agora');
};

describe('atualização entre duas versões', { concurrency: 3 }, () => {
  test('no menu, a versão nova aparece sozinha e só entra quando a pessoa escolhe', async (t) => {
    const { site, page } = await openOld(t);
    site.version = NEW;
    await lookForUpdate(page);
    await page.untilDialog('Atualizar agora');
    const text = await page.dialog();
    for (const part of [`v${OLD}`, `v${NEW}`, `Resumo da ${NEW}.`, `Novidade da ${NEW}.`]) {
      assert.ok(text.includes(part), part);
    }
    await page.choose('Mais tarde');
    await lookForUpdate(page);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    assert.equal(await page.dialog(), '');
    assert.equal(await page.version(), `v${OLD}`);
    await page.click('.offline-update');
    await page.choose('Atualizar agora');
    await page.untilVersion(`v${NEW}`);
    await untilOffline(page);
    assert.deepEqual(page.errors, []);
  });

  test('na partida, só avisa; atualizar grava o que estava pendente e migra o save antigo', async (t) => {
    const { site, page } = await openOld(t);
    await play(page, createOlderSave());
    await page.evaluate(() => void (window.isSamePage = true));
    site.version = NEW;
    await lookForUpdate(page);
    await untilNotice(page, 'update-ready');
    assert.equal(await page.dialog(), '');
    assert.equal(await page.evaluate(() => window.isSamePage), true);
    await openPanelFromSettings(page);
    await page.choose('Atualizar agora');
    await page.untilVersion(`v${NEW}`);
    const { version, revision, data } = await readSave(page);
    assert.equal(version, LAST_VERSION);
    assert.ok(revision > 1);
    assert.equal(data.balance, 145);
    assert.deepEqual(page.errors, []);
  });

  test('se a gravação falha, nada recarrega e dá para tentar de novo', async (t) => {
    const { site, page } = await openOld(t);
    await play(page);
    site.version = NEW;
    await lookForUpdate(page);
    await untilNotice(page, 'update-ready');
    await page.evaluate(() => {
      const { put } = IDBObjectStore.prototype;
      window.restorePut = () => void (IDBObjectStore.prototype.put = put);
      IDBObjectStore.prototype.put = () => {
        throw new DOMException('Sem espaço', 'QuotaExceededError');
      };
    });
    await openPanelFromSettings(page);
    await page.choose('Atualizar agora');
    await page.untilDialog('Atualização não feita');
    assert.equal(await page.version(), `v${OLD}`);
    await page.evaluate(() => window.restorePut());
    await page.choose('Tentar de novo');
    await page.untilVersion(`v${NEW}`);
  });

  test('download interrompido mantém a versão atual, que abre sem internet, e tenta depois', async (t) => {
    const { site, page } = await openOld(t);
    site.version = NEW;
    site.breaks = (path) => path === '/';
    await lookForUpdate(page);
    await untilNotice(page, 'update-failed');
    site.breaks = () => true;
    await page.send('Page.reload');
    await page.untilVersion(`v${OLD}`);
    await untilOffline(page);
    site.breaks = () => false;
    await lookForUpdate(page);
    await page.untilDialog('Atualizar agora');
    await page.choose('Atualizar agora');
    await page.untilVersion(`v${NEW}`);
  });

  test('com duas abas, nenhuma muda até a outra ser fechada', async (t) => {
    const { browser, site, page } = await openOld(t);
    const other = await browser.open(`${site.origin}/`);
    await untilOffline(other);
    await page.send('Page.bringToFront');
    site.version = NEW;
    await lookForUpdate(page);
    await page.untilDialog('Atualizar agora');
    await page.choose('Atualizar agora');
    await page.untilDialog('outra aba');
    assert.deepEqual([await page.version(), await other.version()], [`v${OLD}`, `v${OLD}`]);
    await other.close();
    await page.choose('Tentar de novo');
    await page.untilVersion(`v${NEW}`);
  });
});
