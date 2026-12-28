import { describeIngredients } from '../domain/crafting.js';
import { REPAIRS, canRepair, isLit, isRepaired, isRestored } from '../domain/lighthouse/repairs.js';
import {
  FIRST_LIGHT_FAREWELL,
  FIRST_LIGHT_PAGES,
  KINDLE_OPTION,
  REPAIR_PAGES,
} from '../domain/lore/lighthousePages.js';
import { PointAction, closeOption, createOption } from '../exploration/pointOptions.js';

const mendOption = (state, repairId) => ({
  ...createOption(REPAIR_PAGES[repairId].offer, PointAction.MEND, { repairId }),
  ingredients: describeIngredients(state, REPAIRS[repairId]),
  isAvailable: canRepair(state, repairId),
});

const kindleOption = () => createOption(KINDLE_OPTION, PointAction.KINDLE);

const canKindle = (state) => isRestored(state) && !isLit(state);

export const describeWork = (text, state, { repairId, isBeacon }) => {
  if (!isRepaired(state, repairId)) {
    return { text, options: [mendOption(state, repairId), closeOption('Agora não')] };
  }
  if (isBeacon && canKindle(state)) return { text, options: [kindleOption(), closeOption('Agora não')] };
  return { text, options: [closeOption()] };
};

export const describeMended = (state, { repairId, isBeacon }) => ({
  text: REPAIR_PAGES[repairId].done,
  options: isBeacon && canKindle(state) ? [kindleOption(), closeOption('Agora não')] : [closeOption()],
});

export const isLastGlow = (page) => page === FIRST_LIGHT_PAGES.length - 1;

export const describeFirstLight = (page = 0) => ({
  text: FIRST_LIGHT_PAGES[page],
  options: [
    isLastGlow(page)
      ? closeOption(FIRST_LIGHT_FAREWELL)
      : createOption('Continuar olhando', PointAction.WATCH, { page: page + 1 }),
  ],
});
