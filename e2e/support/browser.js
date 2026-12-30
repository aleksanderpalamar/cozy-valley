import { spawn } from 'node:child_process';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { connectDevtools } from './devtools.js';
import { createPage } from './page.js';
import { waitUntil } from './waitUntil.js';

const CANDIDATES = [
  process.env.CHROME,
  '/usr/bin/google-chrome-stable',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

const FLAGS = [
  '--headless=new',
  '--remote-debugging-port=0',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-background-networking',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--mute-audio',
  '--window-size=1280,720',
];

const findChrome = async () => {
  for (const path of CANDIDATES) {
    const isThere = await access(path).then(() => true, () => false);
    if (isThere) return path;
  }
  throw new Error('Chrome não encontrado. Indique o caminho em CHROME.');
};

const readAddress = async (profile) => {
  const text = await waitUntil(
    () => readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => null),
    'o Chrome abrir',
  );
  const [port, path] = text.trim().split('\n');
  return `ws://127.0.0.1:${port}${path}`;
};

export const launchBrowser = async (t) => {
  const profile = await mkdtemp(join(tmpdir(), 'cozy-chrome-'));
  const chrome = spawn(await findChrome(), [...FLAGS, `--user-data-dir=${profile}`], {
    stdio: 'ignore',
    env: { ...process.env, DBUS_SESSION_BUS_ADDRESS: 'disabled:' },
  });
  const hasExited = new Promise((resolve) => chrome.once('exit', resolve));
  t.after(async () => {
    chrome.kill();
    await hasExited;
    await rm(profile, { recursive: true, force: true, maxRetries: 5 });
  });
  const devtools = await connectDevtools(await readAddress(profile));

  return {
    send: devtools.send,
    async open(url, { script = '' } = {}) {
      const { targetId } = await devtools.send('Target.createTarget', { url: 'about:blank' });
      const page = await createPage(devtools, targetId);
      if (script) await page.send('Page.addScriptToEvaluateOnNewDocument', { source: script });
      await page.send('Page.navigate', { url });
      return page;
    },
  };
};
