import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDialog } from '../src/hud/dialog.js';

const flush = () => new Promise((resolve) => setImmediate(resolve));

const createScenario = (t) => {
  const createNode = () =>
    Object.assign(new EventTarget(), {
      children: [],
      append(...nodes) {
        this.children.push(...nodes);
      },
      replaceChildren(...nodes) {
        this.children = nodes;
      },
    });
  const element = Object.assign(createNode(), {
    open: false,
    dataset: {},
    showModal() {
      element.open = true;
    },
    close() {
      element.open = false;
      setImmediate(() => element.dispatchEvent(new Event('close')));
    },
  });
  globalThis.document = { createElement: createNode };
  t.after(() => delete globalThis.document);
  const click = () => element.children.at(-1).children[0].dispatchEvent(new Event('click'));
  return { element, dialog: createDialog(element), click, title: () => element.children[0]?.textContent };
};
const question = (title) => ({ title, text: '', options: [{ choice: title, label: title }] });

test('uma pergunta espera a outra terminar, sem se sobrepor', async (t) => {
  const { dialog, click, title } = createScenario(t);
  const answers = [];
  ['a', 'b', 'c'].forEach((name) => dialog.ask(question(name)).then((answer) => answers.push(answer)));
  for (const name of ['a', 'b', 'c']) {
    await flush();
    await flush();
    assert.equal(title(), name);
    click();
  }
  await flush();
  await flush();
  assert.deepEqual(answers, ['a', 'b', 'c']);
});

test('o aviso de espera não fecha com Esc e só fecha a si mesmo', async (t) => {
  const { dialog, element, title } = createScenario(t);
  const close = dialog.show({ title: 'espere', text: '' });
  assert.equal(title(), 'espere');
  const escape = new Event('cancel', { cancelable: true });
  element.dispatchEvent(escape);
  assert.equal(escape.defaultPrevented, true);
  await close();
  assert.equal(dialog.isOpen, false);

  dialog.ask(question('a'));
  dialog.show({ title: 'espere', text: '' })();
  await flush();
  assert.equal(title(), 'a');
  const normal = new Event('cancel', { cancelable: true });
  element.dispatchEvent(normal);
  assert.equal(normal.defaultPrevented, false);
});

test('a pergunta feita logo depois do aviso de espera aparece inteira', async (t) => {
  const { dialog, click, title } = createScenario(t);
  dialog.show({ title: 'espere', text: '' })();
  const answer = dialog.ask(question('a'));
  await flush();
  await flush();
  assert.equal(title(), 'a');
  click();
  assert.equal(await answer, 'a');
});
