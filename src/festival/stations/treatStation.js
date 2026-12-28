import { hasJoined } from '../../domain/festival/editions.js';
import { ActivityId } from '../../domain/festival/festivalIds.js';
import { TREATS, listTreats, tasteTreat } from '../../domain/festival/treats.js';
import { describeGains } from '../../eating/describeMeal.js';
import { StationAction, choose, leaveOption } from '../stationView.js';

const { TASTE } = StationAction;

const TEXTS = Object.freeze({
  [ActivityId.REFRESHMENTS]: Object.freeze({
    title: 'Barraca da sombra',
    introduction:
      'Dona Amora montou a barraca onde a sombra passa a tarde inteira. Hoje ninguém paga: cada família trouxe uma coisa, e a lista era só “algo fresco”.',
    done: 'Você já provou a sua parte, e a casca foi para o balde da horta. A sombra continua de graça.',
  }),
  [ActivityId.CAULDRON]: Object.freeze({
    title: 'Caldeirão da vila',
    introduction:
      'O caldeirão está no fogo desde cedo, e cada casa trouxe um pouco do que tinha guardado. Da sua despensa não precisa vir nada. Precisa vir você.',
    done: 'A sua tigela já está na pilha das vazias. O calor dela ainda está nas suas mãos.',
  }),
});

export const createTreatStation = (activityId, { state, update, show }) => {
  const { title, introduction, done } = TEXTS[activityId];
  const showPage = (step, view) => show({ page: `${activityId}-${step}`, title, ...view });

  const open = () => {
    if (hasJoined(state(), activityId)) {
      return showPage('done', { text: done, options: [leaveOption('Aproveitar a festa')] });
    }
    return showPage('start', {
      text: introduction,
      options: [
        ...listTreats(activityId).map((treatId) =>
          choose(TREATS[treatId].name, TASTE, { treatId }, {
            detail: describeGains(TREATS[treatId].nourishment),
          }),
        ),
        leaveOption(),
      ],
    });
  };

  const taste = (treatId) => {
    const result = tasteTreat(state(), treatId);
    if (!result.ok) return open();
    update(result.state);
    const { name, comment } = TREATS[treatId];
    const gains = describeGains(result.gains);
    return showPage('tasted', {
      text: `${name}. ${comment}${gains === '' ? '' : `\n\n${gains}.`}`,
      options: [leaveOption('Aproveitar a festa')],
    });
  };

  return {
    open,
    perform: ({ type, treatId }) => (type === TASTE ? taste(treatId) : open()),
  };
};
