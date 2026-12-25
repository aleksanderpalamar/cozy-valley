import { LoadLevel, capacityOf, describeLoad } from '../domain/load.js';
import { StaminaLevel, staminaLevelOf } from '../domain/stamina.js';

const NOTICE_DURATION_MS = 4200;

const STAMINA_NOTICES = Object.freeze({
  [StaminaLevel.LOW]: 'As patinhas estão pesadas… Um lanche ou um cochilo cairiam bem.',
});
const LOAD_NOTICES = Object.freeze({
  [LoadLevel.HEAVY]: 'Você está ficando pesada e vai andar mais devagar. O baú de casa pode guardar uma parte.',
  [LoadLevel.FULL]: 'Você está ficando muito pesada! Que tal guardar alguns itens no baú de casa?',
  [LoadLevel.OVER]: 'Você está pesada demais! Guarde alguns itens no baú de casa para andar melhor.',
});

const createWatch = (read, notices) => {
  let level = read();
  return () => {
    const next = read();
    if (next === level) return null;
    level = next;
    return { text: notices[level] ?? null };
  };
};

export const createFatigueNotices = ({ store, announcer, isBusy }) => {
  const readLoad = () => describeLoad(store.state.inventory, capacityOf(store.state)).level;
  const watches = [
    createWatch(readLoad, LOAD_NOTICES),
    createWatch(() => staminaLevelOf(store.state.stamina), STAMINA_NOTICES),
  ];
  let waiting = null;

  return {
    update() {
      watches.forEach((look) => {
        const change = look();
        if (change) waiting = change.text;
      });
      if (waiting === null || isBusy() || announcer.isShowing) return;
      announcer.announce(waiting, NOTICE_DURATION_MS);
      waiting = null;
    },
  };
};
