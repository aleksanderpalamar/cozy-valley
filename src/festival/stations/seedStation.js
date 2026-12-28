import {
  HELPER_SEEDS,
  SWAP_SIZE,
  helpWithSeeds,
  listOfferedSeeds,
  listSwappableSeeds,
  swapSeeds,
} from '../../domain/festival/contributions.js';
import { hasJoined, recordActivity } from '../../domain/festival/editions.js';
import { ActivityId, Involvement } from '../../domain/festival/festivalIds.js';
import { countItem } from '../../domain/inventory.js';
import { ITEM_CATALOG } from '../../itemCatalog.js';
import { StationAction, backOption, choose, describeRefusal, leaveOption } from '../stationView.js';

const { GIVE, HELP, WANT, CONFIRM, WATCH } = StationAction;
const TITLE = 'Mesa da troca de sementes';
const nameOf = (itemId) => ITEM_CATALOG[itemId].name;

const DONE =
  'A sua troca já está feita. Cada pacotinho leva o nome de quem plantou, e alguém acabou de escrever o seu em um deles.';

export const createSeedStation = ({ state, update, show }) => {
  const showPage = (step, view) => show({ page: `seeds-${step}`, title: TITLE, ...view });

  const open = () => {
    if (hasJoined(state(), ActivityId.SEED_SWAP)) {
      return showPage('done', { text: DONE, options: [leaveOption('Aproveitar a festa')] });
    }
    const { inventory } = state();
    return showPage('start', {
      text: `Aqui semente não se compra: ${SWAP_SIZE} de uma por ${SWAP_SIZE} de outra. Guardar em muitas casas é um jeito de não perder.\n\nSe não tiver o que trocar, separar pacotinhos também conta, e quem ajuda leva ${HELPER_SEEDS}.`,
      options: [
        ...listSwappableSeeds(state()).map((itemId) =>
          choose(`Trocar ${nameOf(itemId).toLocaleLowerCase('pt-BR')}`, GIVE, { givenId: itemId }, {
            itemId,
            owned: countItem(inventory, itemId),
          }),
        ),
        choose('Ajudar a separar sementes', HELP),
        choose('Só olhar um pouco', WATCH),
        leaveOption(),
      ],
    });
  };

  const showOffers = (givenId) =>
    showPage('offers', {
      text:
        givenId === null
          ? `Você separou, contou e dobrou os papéis. Escolha ${HELPER_SEEDS} para levar.`
          : `Você oferece ${SWAP_SIZE} × ${nameOf(givenId)}. Qual delas gostaria de receber?`,
      options: [
        ...listOfferedSeeds(givenId).map((itemId) =>
          choose(nameOf(itemId), WANT, { givenId, wantedId: itemId }, { itemId }),
        ),
        backOption(),
      ],
    });

  const describeConfirmation = ({ givenId, wantedId }) => ({
    text:
      givenId === null
        ? `Levar ${HELPER_SEEDS} × ${nameOf(wantedId)}?`
        : `Saem da sua mochila ${SWAP_SIZE} × ${nameOf(givenId)}. Entram ${SWAP_SIZE} × ${nameOf(wantedId)}. Pode ser?`,
    options: [
      choose(givenId === null ? 'Levar' : 'Trocar', CONFIRM, { givenId, wantedId }),
      backOption('Pensar melhor'),
    ],
  });

  const settle = ({ givenId, wantedId }) => {
    const result =
      givenId === null ? helpWithSeeds(state(), wantedId) : swapSeeds(state(), givenId, wantedId);
    if (!result.ok) {
      return showPage('confirm', describeRefusal(describeConfirmation({ givenId, wantedId }), result));
    }
    update(result.state);
    return showPage('settled', {
      text: `${nameOf(wantedId)}: o pacotinho veio dobrado em quatro, com um desenho no canto. Quem desenhou assinou com uma folha.`,
      options: [leaveOption('Aproveitar a festa')],
    });
  };

  const watch = () => {
    update(recordActivity(state(), ActivityId.SEED_SWAP, Involvement.WATCHED));
    return showPage('watch', {
      text: 'Celina lê os nomes dos pacotinhos em voz alta. Tico oferece um caroço de manga pela terceira vez. A mesa fica mais cheia do que estava, embora todo mundo tenha levado alguma coisa.',
      options: [backOption('Chegar mais perto'), leaveOption('Até logo')],
    });
  };

  return {
    open,
    perform(action) {
      switch (action.type) {
        case GIVE:
          return showOffers(action.givenId);
        case HELP:
          return showOffers(null);
        case WANT:
          return showPage('confirm', describeConfirmation(action));
        case CONFIRM:
          return settle(action);
        case WATCH:
          return watch();
        default:
          return open();
      }
    },
  };
};
