import { recordActivity } from '../../domain/festival/editions.js';
import { currentFestival } from '../../domain/festival/festivalClock.js';
import { ActivityId, Involvement } from '../../domain/festival/festivalIds.js';
import { isSheltered } from '../../domain/festival/festivalVenue.js';
import { atTime } from '../../domain/time/timeConfig.js';
import { StationAction, choose, leaveOption } from '../stationView.js';

const GOLDEN_HOUR = atTime(17);
const AFTER_SUNSET = atTime(19);

const describeSun = (state) => {
  if (isSheltered(state, currentFestival(state))) {
    return 'A chuva risca a janela da cantina, e atrás dela a claridade vai mudando de cor sem mostrar de onde vem. O sol também está se pondo hoje. Só que hoje ele pediu licença.';
  }
  const { minutes } = state.clock;
  if (minutes < GOLDEN_HOUR) {
    return 'O sol ainda está alto, e a água brilha como se estivesse cheia de moedas. As ondas chegam, contam alguma coisa para a areia e voltam para buscar o resto.';
  }
  if (minutes < AFTER_SUNSET) {
    return 'O sol encosta na água e, em vez de apagar, se espalha. Por um tempo ninguém fala. Depois alguém ri, sem motivo nenhum, e os outros entendem.';
  }
  return 'O sol já foi, mas deixou a porta encostada: uma linha clara no fim do mar. A areia ainda está morna, guardando o dia debaixo dos seus pés.';
};

const describeLights = ({ clock }) =>
  clock.minutes < AFTER_SUNSET
    ? 'O chão está frio, a almofada, não. As lanternas balançam no mesmo vento, cada uma no seu tempo. Você não precisa fazer nada com isso.'
    : 'A música vai baixando sem avisar. Uma lanterna apaga, e alguém a acende de novo com a chama da vizinha. A chama que ajudou não ficou menor. Você repara nisso e fica mais um pouco.';

const TEXTS = Object.freeze({
  [ActivityId.SUNSET]: Object.freeze({
    title: 'Um lugar para olhar',
    introduction: 'Uma toalha estendida, um lugar livre ao lado. Ninguém está esperando nada de você aqui.',
    sit: 'Sentar e olhar',
    describe: describeSun,
  }),
  [ActivityId.QUIET_LIGHTS]: Object.freeze({
    title: 'Perto das lanternas',
    introduction: 'Duas almofadas perto da luz. Daqui se ouve a festa inteira, um pouco mais baixo.',
    sit: 'Ficar um pouco em silêncio',
    describe: describeLights,
  }),
});

export const createRestStation = (activityId, { state, update, show, remember }) => {
  const { title, introduction, sit, describe } = TEXTS[activityId];

  const open = () =>
    show({
      page: `${activityId}-start`,
      title,
      text: introduction,
      options: [choose(sit, StationAction.SIT), leaveOption()],
    });

  const rest = () => {
    update(recordActivity(state(), activityId, Involvement.JOINED));
    show({
      page: `${activityId}-rest`,
      title,
      text: describe(state()),
      options: [leaveOption('Levantar devagar')],
    });
    remember(activityId);
  };

  return { open, perform: ({ type }) => (type === StationAction.SIT ? rest() : open()) };
};
