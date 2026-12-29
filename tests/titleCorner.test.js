import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createReleasePlugin } from '../build/releasePlugin.js';
import { ABOUT_AUTHOR } from '../src/controls/aboutAuthor.js';
import { createInfoScreen } from '../src/controls/infoScreen.js';
import { VALLEY_INTRO } from '../src/controls/valleyIntro.js';

const REPOSITORY = 'https://exemplo.test/jogo';
const root = new URL('../', import.meta.url);
const page = await readFile(new URL('index.html', root), 'utf8');

const render = (version) =>
  createReleasePlugin({
    packageInfo: { version, repository: { url: REPOSITORY } },
  }).transformIndexHtml.handler(page);

test('o menu mostra a versão do pacote e muda com ela', () => {
  assert.match(render('1.2.3'), /<span id="game-version">v1\.2\.3<\/span>/);
  assert.match(render('2.0.0'), /<span id="game-version">v2\.0\.0<\/span>/);
  assert.doesNotMatch(render('1.2.3'), /%GAME_/);
});

test('a página não guarda um número de versão escrito à mão', () => {
  assert.doesNotMatch(page, /v\d+\.\d+\.\d+/);
});

test('o GitHub fica antes da versão e abre fora do jogo', () => {
  const corner = render('1.2.3').match(/<footer id="title-corner">[\s\S]*?<\/footer>/)[0];
  assert.ok(corner.indexOf('GitHub') < corner.indexOf('game-version'));
  const [link] = corner.match(/<a [^>]*>/);
  assert.ok(link.includes(`href="${REPOSITORY}"`));
  assert.match(link, /target="_blank"/);
  assert.match(link, /rel="noopener noreferrer"/);
});

test('a versão vale também durante o desenvolvimento', () => {
  assert.equal(createReleasePlugin({ packageInfo: {} }).apply, undefined);
});

test('o menu traz Configurações e Sobre, sem um botão de controles à parte', () => {
  const options = page.match(/<div class="title-options">[\s\S]*?<\/div>/)[0];
  const labels = [...options.matchAll(/<button[^>]*>([^<]*)</g)].map(([, label]) => label);
  assert.deepEqual(labels, [
    'Novo jogo',
    'Continuar',
    'Configurações',
    'Conheça o vale',
    'Sobre',
    'Instalar Cozy Valley',
  ]);
});

test('sobre conta a trajetória de quem fez o jogo', () => {
  assert.equal(ABOUT_AUTHOR.title, 'Sobre');
  const subjects = [
    'Aleksander Palamar',
    'mais de 20 anos',
    '1997',
    '12 anos',
    'Visual Basic',
    'Delphi',
    'FATEC Curitiba',
    'Dom Bosco',
    'FIAP',
  ];
  subjects.forEach((subject) => assert.ok(ABOUT_AUTHOR.text.includes(subject), subject));
});

test('conheça o vale fala da inspiração e do folclore, uma janela por vez', async () => {
  const asked = [];
  let close = null;
  const dialog = {
    ask: (content) => {
      asked.push(content);
      return new Promise((resolve) => {
        close = resolve;
      });
    },
  };
  const intro = createInfoScreen(dialog, VALLEY_INTRO);
  const first = intro.open();
  await intro.open();
  assert.equal(asked.length, 1);
  assert.equal(asked[0].title, 'Conheça o vale');
  for (const subject of ['Stardew Valley', 'folclore brasileiro', 'Saci', 'Iara']) {
    assert.ok(asked[0].text.includes(subject), subject);
  }
  close(null);
  await first;
  intro.open();
  assert.equal(asked.length, 2);
});
