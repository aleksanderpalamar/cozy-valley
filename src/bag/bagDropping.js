import { DropRoom, findDropPlaces } from '../domain/dropPlaces.js';
import { dropSlots, listDrops } from '../domain/drops.js';
import { FailureReason } from '../domain/failureReason.js';
import { Gait, gaitOf } from '../domain/sea/gait.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const ONE_UNIT = 1;
const MANY_ITEMS = 3;
const TIME_LEFT = 'O que fica no chão some em 3 minutos. Para pegar de volta, chegue perto.';

export const toggleMark = (marked, index) =>
  marked.includes(index) ? marked.filter((other) => other !== index) : [...marked, index];

export const describeMarks = ({ length }) =>
  `${length === 1 ? '1 espaço marcado' : `${length} espaços marcados`}. Arraste para fora da mochila para soltar tudo no chão.`;

const listPicks = ({ inventory }, marked, index, isAdding) => {
  const isTogether = isAdding || marked.includes(index);
  if (!isTogether) return [{ index, quantity: ONE_UNIT }];
  return [...new Set([...marked, index])].map((place) => ({
    index: place,
    quantity: inventory[place]?.quantity ?? ONE_UNIT,
  }));
};

export const dropFromBag = (state, floor, { marked, index, isAdding }) => {
  const picks = listPicks(state, marked, index, isAdding);
  const nearby = listDrops(state, state.location);
  const isRowing = gaitOf(state, state.location.regionId) === Gait.ROW;
  const room = isRowing ? DropRoom.ABOARD : DropRoom.ON_FOOT;
  const places = findDropPlaces(floor, state.location, nearby, picks.length, room);
  return dropSlots(state, picks, places);
};

const sumByItem = (dropped) =>
  Object.entries(
    dropped.reduce((totals, { itemId, quantity }) => ({ ...totals, [itemId]: (totals[itemId] ?? 0) + quantity }), {}),
  );

export const describeDrop = ({ dropped, isPartial }) => {
  const things = sumByItem(dropped).map(([itemId, quantity]) => `${quantity} ${ITEM_CATALOG[itemId].name}`);
  const names = things.length > MANY_ITEMS ? `${things.length} itens` : things.join(', ');
  const kept = isPartial ? [FAILURE_MESSAGES[FailureReason.ONE_OF_A_KIND]] : [];
  return [`Você soltou no chão: ${names}.`, TIME_LEFT, ...kept].join(' ');
};
