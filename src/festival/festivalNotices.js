import { editionIdOf, hasVisited, visitFestival } from '../domain/festival/editions.js';
import { openFestival } from '../domain/festival/festivalClock.js';
import { FESTIVALS } from '../domain/festival/festivals.js';
import { venueOf } from '../domain/festival/festivalVenue.js';

const NOTICE_DURATION_MS = 6000;

const describeWelcome = ({ festivalId }) =>
  `${FESTIVALS[festivalId].name}! Chegue como quiser: dá para participar, só olhar ou ir e voltar.`;

const describeMove = ({ festivalId }) =>
  `Por causa da chuva, a ${FESTIVALS[festivalId].name} está na cantina. A porta está aberta.`;

const describeEnd = ({ festivalId }) =>
  `A ${FESTIVALS[festivalId].name} terminou. Todo mundo ajuda a recolher, e o lugar volta a ser como era.`;

export const createFestivalNotices = ({ store, regionId, announcer, isBusy }) => {
  let attending = null;
  let movedEdition = null;
  let waiting = null;

  const welcome = (state, current) => {
    if (hasVisited(state, current)) return;
    store.update(visitFestival(state));
    waiting = describeWelcome(current);
  };

  const tellMove = (current) => {
    if (movedEdition === editionIdOf(current)) return;
    movedEdition = editionIdOf(current);
    waiting = describeMove(current);
  };

  const follow = (state, current) => {
    const venue = venueOf(state, current);
    const isHere = venue.regionId === regionId;
    attending = isHere ? current : null;
    if (isHere) welcome(state, current);
    else if (venue.isSheltered && FESTIVALS[current.festivalId].regionId === regionId) tellMove(current);
  };

  const farewell = () => {
    if (attending === null) return;
    waiting = describeEnd(attending);
    attending = null;
  };

  return {
    update() {
      const { state } = store;
      const current = openFestival(state);
      if (current === null) farewell();
      else follow(state, current);
      if (waiting === null || isBusy() || announcer.isShowing) return;
      announcer.announce(waiting, NOTICE_DURATION_MS);
      waiting = null;
    },
  };
};
