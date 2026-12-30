import { createElement } from './elements.js';
import { TAP_SLOP } from './press.js';

const PRIMARY_BUTTON = 0;
const HOLD_MS = 280;
const SLOT = '.bag-slot[data-carried]';
const INSIDE = '#bag, #hotbar';

const isAddingKey = ({ ctrlKey, metaKey }) => ctrlKey || metaKey;

const isInside = ({ clientX, clientY }) =>
  document.elementFromPoint(clientX, clientY)?.closest(INSIDE) != null;

const listCarried = (container, { slot, isAdding }) => {
  const marked = [...container.querySelectorAll(`${SLOT}[data-marked="true"]`)];
  if (!isAdding && !marked.includes(slot)) return { slots: [slot], parts: '.item-icon' };
  return { slots: [...new Set([...marked, slot])], parts: '.item-icon, .hotbar-quantity' };
};

const createGhost = (container, press) => {
  const { slots, parts } = listCarried(container, press);
  const ghost = createElement('div', 'bag-ghost');
  ghost.append(
    ...slots.map((slot) => {
      const thing = createElement('span', 'bag-ghost-item');
      thing.append(...[...slot.querySelectorAll(parts)].map((part) => part.cloneNode(true)));
      return thing;
    }),
  );
  return ghost;
};

export const bindSlotDrag = (container, { onDrop, onMark }) => {
  let press = null;

  const cancel = () => {
    clearTimeout(press?.timer);
    press?.ghost?.remove();
    press = null;
  };

  const follow = (point) => {
    const { ghost } = press;
    ghost.style.left = `${point.clientX}px`;
    ghost.style.top = `${point.clientY}px`;
    ghost.dataset.outside = String(!isInside(point));
  };

  const lift = (point) => {
    press.ghost = createGhost(container, press);
    document.body.append(press.ghost);
    follow(point);
  };

  const start = (event) => {
    cancel();
    const slot = event.target.closest(SLOT);
    if (slot === null || event.button !== PRIMARY_BUTTON) return;
    const { pointerId, clientX, clientY } = event;
    const isAdding = isAddingKey(event);
    if (isAdding) {
      event.preventDefault();
      event.stopPropagation();
    }
    press = { pointerId, clientX, clientY, slot, isAdding, isTouch: event.pointerType === 'touch', ghost: null };
    if (press.isTouch) press.timer = setTimeout(() => lift(press), HOLD_MS);
  };

  const move = (event) => {
    if (press?.pointerId !== event.pointerId) return;
    if (press.ghost) {
      follow(event);
      return;
    }
    const isStill = Math.hypot(event.clientX - press.clientX, event.clientY - press.clientY) <= TAP_SLOP;
    if (isStill) return;
    if (press.isTouch) cancel();
    else lift(event);
  };

  const finish = (event) => {
    if (press?.pointerId !== event.pointerId) return;
    const { ghost, isAdding, slot } = press;
    const index = Number(slot.dataset.carried);
    cancel();
    if (ghost && !isInside(event)) onDrop(index, { isAdding });
    if (!ghost && isAdding) onMark(index);
  };

  const holdScroll = (event) => {
    if (press?.ghost && event.cancelable) event.preventDefault();
  };

  container.addEventListener('pointerdown', start, { capture: true });
  container.addEventListener('touchmove', holdScroll, { passive: false });
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', cancel);
  window.addEventListener('blur', cancel);

  return { cancel };
};
