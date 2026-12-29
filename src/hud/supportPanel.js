import { createElement } from './elements.js';
import { createQrCanvas } from './qrCanvas.js';

const createOption = (label, listener) => {
  const button = createElement('button', 'dialog-option', label);
  button.type = 'button';
  button.addEventListener('click', listener);
  return button;
};

const createCodeField = ({ code, codeLabel }) => {
  const field = createElement('input', 'support-code');
  Object.assign(field, { type: 'text', readOnly: true, tabIndex: -1, value: code });
  field.setAttribute('aria-label', codeLabel);
  field.addEventListener('click', () => field.select());
  return field;
};

export const createSupportPanel = (content, choose) => {
  const field = createCodeField(content);
  const answer = createElement('p', 'support-answer');
  answer.setAttribute('role', 'status');
  const copy = async () => {
    const { isCopied, text } = await content.copy();
    answer.textContent = text;
    if (isCopied) return;
    field.focus();
    field.select();
  };
  const copyButton = createOption(content.copyLabel, copy);
  copyButton.autofocus = true;
  const actions = createElement('div', 'dialog-options');
  actions.append(
    copyButton,
    createOption(content.back.label, () => choose(content.back.choice)),
  );
  const panel = createElement('div', 'support-panel');
  panel.append(
    createQrCanvas(content.rows, content.imageLabel),
    createElement('p', 'support-receiver', content.receiver),
    createElement('p', 'support-hint', content.hint),
    field,
    answer,
    actions,
  );
  return panel;
};
