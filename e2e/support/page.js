import { writeFile } from 'node:fs/promises';
import { waitUntil } from './waitUntil.js';

const DIALOG_BUTTON = 'dialog[open] button';

export const createPage = async (devtools, targetId) => {
  const { sessionId } = await devtools.send('Target.attachToTarget', { targetId, flatten: true });
  const errors = [];
  const workers = new Map();
  const send = (method, params) => devtools.send(method, params, sessionId);

  devtools.listen(({ method, params, sessionId: origin }) => {
    if (origin !== sessionId) return;
    if (method === 'Runtime.exceptionThrown') errors.push(params.exceptionDetails.exception?.description);
    if (method === 'ServiceWorker.workerRegistrationUpdated') {
      params.registrations.forEach((item) => workers.set(item.scopeURL, item.registrationId));
    }
  });
  await Promise.all(['Page', 'Runtime', 'ServiceWorker'].map((domain) => send(`${domain}.enable`)));

  const evaluate = async (action, ...options) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression: `(${action})(...${JSON.stringify(options)})`,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description);
    return result.value;
  };

  const readScreen = () =>
    evaluate(() => (document.querySelector('dialog[open]') ?? document.body).innerText).catch(String);

  const until = (description, action, ...options) =>
    waitUntil(() => evaluate(action, ...options).catch(() => false), description, readScreen);

  const click = (selector) =>
    until(selector, (target) => {
      const element = document.querySelector(target);
      if (!element || element.offsetParent === null) return false;
      element.click();
      return true;
    }, selector);

  return {
    errors,
    send,
    evaluate,
    until,
    click,
    async tap(selector) {
      const place = await until(selector, (target) => {
        const { x, y, width, height } = document.querySelector(target).getBoundingClientRect();
        return width > 0 && { x: x + width / 2, y: y + height / 2 };
      }, selector);
      for (const type of ['mousePressed', 'mouseReleased']) {
        await send('Input.dispatchMouseEvent', { type, ...place, button: 'left', clickCount: 1 });
      }
    },
    registrationId: (scope) => workers.get(scope),
    choose: (label) =>
      until(`botão ${label}`, (selector, text) => {
        const button = [...document.querySelectorAll(selector)].find((item) => item.textContent === text);
        button?.click();
        return Boolean(button);
      }, DIALOG_BUTTON, label),
    dialog: () => evaluate(() => document.querySelector('dialog[open]')?.innerText ?? ''),
    untilDialog: (part) =>
      until(`janela com "${part}"`, (text) => document.querySelector('dialog[open]')?.innerText.includes(text), part),
    version: () => evaluate(() => document.querySelector('#game-version').textContent),
    untilVersion: (version) =>
      until(`versão ${version}`, (text) => document.querySelector('#game-version')?.textContent === text, version),
    async screenshot(path) {
      const { data } = await send('Page.captureScreenshot');
      await writeFile(path, Buffer.from(data, 'base64'));
    },
    close: () => devtools.send('Target.closeTarget', { targetId }),
  };
};
