import { LoadLevel, capacityOf, describeLoad } from '../domain/load.js';
import { NeedLevel, needLevelOf } from '../domain/needs.js';
import { Need } from '../domain/needsConfig.js';
import { PANTRY_NOTICES, createSpoilWatch, readPantry } from '../pantry/freshnessWatch.js';
import { StaminaLevel, staminaLevelOf } from '../domain/stamina.js';

const NOTICE_DURATION_MS = 4200;

const STAMINA_NOTICES = Object.freeze({
  [StaminaLevel.LOW]: 'As pernas estão pesadas… Um lanche ou um cochilo cairiam bem.',
});
const LOAD_NOTICES = Object.freeze({
  [LoadLevel.HEAVY]: 'A mochila está ficando pesada e deixa o passo mais lento. O baú de casa pode guardar uma parte.',
  [LoadLevel.FULL]: 'A mochila está ficando muito pesada! Que tal guardar alguns itens no baú de casa?',
  [LoadLevel.OVER]: 'A mochila está pesada demais! Guarde alguns itens no baú de casa para andar melhor.',
});

const SATIETY_NOTICES = Object.freeze({
  [NeedLevel.LOW]: 'A barriga roncou baixinho. Quando der vontade, um lanche cai bem.',
});
const HYDRATION_NOTICES = Object.freeze({
  [NeedLevel.LOW]: 'Um gole de água fresca cairia bem. Sem pressa: o poço e o rio esperam.',
});

const createWatch = (read, notices) => {
  let level = read();
  let waiting = null;
  return {
    look() {
      const next = read();
      if (next === level) return;
      level = next;
      waiting = notices[level] ?? null;
    },
    isWaiting: () => waiting !== null,
    take() {
      const text = waiting;
      waiting = null;
      return text;
    },
  };
};

export const createFatigueNotices = ({ store, announcer, isBusy }) => {
  const readLoad = () => describeLoad(store.state.inventory, capacityOf(store.state)).level;
  const watches = [
    createSpoilWatch(store),
    createWatch(readLoad, LOAD_NOTICES),
    createWatch(() => staminaLevelOf(store.state.stamina), STAMINA_NOTICES),
    createWatch(() => needLevelOf(store.state.needs[Need.SATIETY]), SATIETY_NOTICES),
    createWatch(() => needLevelOf(store.state.needs[Need.HYDRATION]), HYDRATION_NOTICES),
    createWatch(() => readPantry(store.state), PANTRY_NOTICES),
  ];

  return {
    update() {
      watches.forEach((watch) => watch.look());
      const next = watches.find((watch) => watch.isWaiting());
      if (!next || isBusy() || announcer.isShowing) return;
      announcer.announce(next.take(), NOTICE_DURATION_MS);
    },
  };
};
