import { isBellRung } from '../domain/bell.js';
import { resolvePage } from '../domain/conditions.js';
import { countItem } from '../domain/inventory.js';
import { ItemId } from '../domain/items.js';
import { FIRST_TOLL_PAGES, HANGING_TEXT, TOLL_PAGES } from '../domain/lore/bellPages.js';
import { PointAction, closeOption, createOption } from './pointOptions.js';

const ringOption = () => createOption('Tocar o sino', PointAction.RING);

const listBellOptions = (state) => {
  if (isBellRung(state)) return [ringOption(), closeOption()];
  if (countItem(state.inventory, ItemId.BELL_TONGUE) === 0) return [closeOption()];
  return [createOption('Prender o badalo', PointAction.HANG_CLAPPER), closeOption('Agora não')];
};

export const describeBell = (text, state) => ({ text, options: listBellOptions(state) });

export const describeHanging = () => ({
  text: HANGING_TEXT,
  options: [ringOption(), closeOption('Guardar o badalo de volta')],
});

export const isLastEcho = (page) => page === FIRST_TOLL_PAGES.length - 1;

export const describeFirstToll = (page = 0) => {
  const option = isLastEcho(page)
    ? closeOption('Por nós dois, vovô')
    : createOption('Continuar ouvindo', PointAction.LISTEN, { page: page + 1 });
  return { text: FIRST_TOLL_PAGES[page], options: [option] };
};

export const describeToll = (state) => ({
  text: resolvePage(state, TOLL_PAGES).text,
  options: [closeOption()],
});
