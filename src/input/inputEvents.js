import { NO_INTENT } from '../domain/movement.js';

export const INPUT_EVENTS = Object.freeze([
  'onUse',
  'onTool',
  'onConfirm',
  'onCancel',
  'onNavigate',
  'onTurn',
  'onBag',
  'onJournal',
  'onNextPage',
  'onEat',
  'onEdit',
  'onSelectSlot',
]);

const ignore = () => {};

export const createSilentInput = () => ({
  ...Object.fromEntries(INPUT_EVENTS.map((name) => [name, ignore])),
  readIntent: () => NO_INTENT,
});
