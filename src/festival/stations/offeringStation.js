import { lendAHand } from '../../domain/festival/contributions.js';
import { hasJoined } from '../../domain/festival/editions.js';
import { countItem } from '../../domain/inventory.js';
import { ITEM_CATALOG } from '../../itemCatalog.js';
import { StationAction, backOption, choose, describeRefusal, leaveOption } from '../stationView.js';
import { OFFERINGS } from './offeringTexts.js';

const { GIVE, HELP, CONFIRM } = StationAction;
const nameOf = (itemId) => ITEM_CATALOG[itemId].name;

export const createOfferingStation = (activityId, { state, update, show, remember }) => {
  const texts = OFFERINGS[activityId];
  const showPage = (step, view) =>
    show({ page: `${activityId}-${step}`, title: texts.title, ...view });

  const open = () => {
    if (hasJoined(state(), activityId)) {
      return showPage('done', { text: texts.done, options: [leaveOption('Aproveitar a festa')] });
    }
    return showPage('start', {
      text: texts.introduction,
      options: [
        choose(texts.help, HELP),
        ...texts.list(state()).map((itemId) =>
          choose(`${texts.verb}: ${nameOf(itemId)}`, GIVE, { givenId: itemId }, {
            itemId,
            owned: countItem(state().inventory, itemId),
            section: 'Da sua mochila',
          }),
        ),
        leaveOption(),
      ],
    });
  };

  const describeConfirmation = (givenId) => ({
    text: texts.confirm(nameOf(givenId)),
    options: [choose(texts.verb, CONFIRM, { givenId }), backOption('Pensar melhor')],
  });

  const settle = (result, text) => {
    update(result.state);
    showPage('settled', { text, options: [leaveOption('Aproveitar a festa')] });
    remember(activityId);
  };

  const give = (givenId) => {
    const result = texts.give(state(), givenId);
    if (!result.ok) return showPage('confirm', describeRefusal(describeConfirmation(givenId), result));
    return settle(result, texts.given(nameOf(givenId), result.gains));
  };

  const help = () => {
    const result = lendAHand(state(), activityId);
    return result.ok ? settle(result, texts.helped(result.gains)) : open();
  };

  return {
    open,
    perform({ type, givenId }) {
      switch (type) {
        case GIVE:
          return showPage('confirm', describeConfirmation(givenId));
        case CONFIRM:
          return give(givenId);
        case HELP:
          return help();
        default:
          return open();
      }
    },
  };
};
