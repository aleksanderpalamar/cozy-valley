import { createElement } from './elements.js';

const describeChange = ({ from, to }) => (to > from ? `${from} → ${to}` : `${from}`);

const createSpan = (className, start, end) => {
  const span = createElement('span', className);
  span.style.left = `${start}%`;
  span.style.width = `${end - start}%`;
  return span;
};

const createBar = (recovery) => {
  const { kind, label, from, to } = recovery;
  const row = createElement('div', 'recovery-row');
  const track = createElement('span', 'recovery-track');
  track.setAttribute('aria-hidden', 'true');
  track.append(createSpan('recovery-now', 0, from), createSpan('recovery-gain', from, to));
  row.dataset.kind = kind;
  row.append(
    createElement('span', 'recovery-label', label),
    track,
    createElement('span', 'recovery-value', describeChange(recovery)),
  );
  return row;
};

export const createRecoveryBars = (recovery) => {
  const bars = createElement('div', 'recovery-bars');
  bars.append(...recovery.map(createBar));
  return bars;
};
