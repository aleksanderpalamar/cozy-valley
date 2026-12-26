import { enjoyOrder } from '../domain/dining/orders.js';

export const SERVE_MS = 900;
export const MEAL_MS = 5_200;

const MealPhase = Object.freeze({ IDLE: 'idle', SERVING: 'serving', EATING: 'eating' });

export const createMealSession = ({ store, delay, stage, onDone }) => {
  let phase = MealPhase.IDLE;
  let timer = null;

  const settle = () => {
    timer?.remove();
    timer = null;
    phase = MealPhase.IDLE;
    stage.clear();
  };

  const finish = () => {
    if (phase !== MealPhase.EATING) return;
    settle();
    const result = enjoyOrder(store.state);
    if (!result.ok) return;
    store.update(result.state);
    onDone(result);
  };

  const taste = (order) => {
    phase = MealPhase.EATING;
    stage.taste(order);
    timer = delay(MEAL_MS, finish);
  };

  return {
    isOpen: () => phase !== MealPhase.IDLE,
    start() {
      const { order } = store.state.dining;
      if (order === null || phase !== MealPhase.IDLE) return;
      phase = MealPhase.SERVING;
      stage.serve(order);
      timer = delay(SERVE_MS, () => taste(order));
    },
    interrupt() {
      if (phase !== MealPhase.IDLE) settle();
    },
    confirm: finish,
    choose: finish,
    close: finish,
    navigate() {},
  };
};
