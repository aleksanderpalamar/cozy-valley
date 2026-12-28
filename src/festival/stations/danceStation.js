import { DanceWay, inviteToDance, joinDance } from '../../domain/festival/dance.js';
import { hasJoined } from '../../domain/festival/editions.js';
import { ActivityId } from '../../domain/festival/festivalIds.js';
import { NPCS } from '../../domain/npcs.js';
import { StationAction, backOption, choose, leaveOption } from '../stationView.js';

const { DANCE, INVITE, LIST_GUESTS, REST } = StationAction;
const { CIRCLE, ALONE, PAIR, WATCH } = DanceWay;
const TITLE = 'Roda em volta do fogo';
const nameOf = (npcId) => NPCS[npcId].name;

const WAYS = Object.freeze({
  [CIRCLE]: () =>
    'Quatro passos para um lado, um respiro, todo mundo para o meio, e palmas. Se você se perder, a pessoa do lado ajuda. Não é preciso ouvir a música nem acertar nada: a roda anda sozinha.',
  [ALONE]: () =>
    'Você dança no seu canto, do seu jeito, e a roda passa por perto como quem cumprimenta. Aqui o passo certo é o que o corpo quiser.',
  [PAIR]: (partner) =>
    `${nameOf(partner)} ao seu lado, a roda em volta dos dois. Quatro passos, um respiro, todo mundo para o meio, e palmas. Ninguém conduz: vocês combinam no caminho.`,
  [WATCH]: () =>
    'Você fica olhando daqui. As sombras dançam na neve um pouco maiores que as pessoas. Quem olha também segura a roda.',
});

const listWays = (way) => [
  ...(way === CIRCLE ? [] : [choose('Entrar na roda', DANCE, { way: CIRCLE })]),
  ...(way === ALONE ? [] : [choose('Dançar no meu canto', DANCE, { way: ALONE })]),
];

export const createDanceStation = (tools) => {
  const { state, update, show, companions, dance } = tools;
  const showPage = (step, view) => show({ page: `dance-${step}`, title: TITLE, ...view });
  const listDancers = () => companions().filter((npcId) => inviteToDance(state(), npcId).isWilling);

  const describeWelcome = (host) => {
    const scene = 'A roda gira devagar em volta do fogo, ao som de uma sanfona antiga que alguém consertou com linha.';
    if (hasJoined(state(), ActivityId.DANCE)) return `${scene} O seu lugar continua guardado.`;
    if (host === null) return `${scene} Dá para entrar em qualquer ponto, e sair também.`;
    return `${scene}\n\n${nameOf(host)} chega perto e oferece a mão, sem puxar: “Quer dançar? Se não quiser, a gente conversa do mesmo jeito.”`;
  };

  const open = () => {
    dance.stop();
    const [host = null] = hasJoined(state(), ActivityId.DANCE) ? [] : listDancers();
    showPage('start', {
      text: describeWelcome(host),
      options: [
        ...(host === null ? [] : [choose(`Aceitar a mão de ${nameOf(host)}`, DANCE, { way: PAIR, partner: host })]),
        ...listWays(null),
        ...(companions().length === 0 ? [] : [choose('Convidar alguém', LIST_GUESTS)]),
        choose(host === null ? 'Só olhar daqui' : 'Agradecer e só olhar', DANCE, { way: WATCH }),
        leaveOption(),
      ],
    });
  };

  const listGuests = () =>
    showPage('guests', {
      text: 'Quem você gostaria de convidar? Toda resposta é boa resposta.',
      options: [
        ...companions().map((npcId) => choose(nameOf(npcId), INVITE, { npcId })),
        backOption(),
      ],
    });

  const invite = (npcId) => {
    const { isWilling, text } = inviteToDance(state(), npcId);
    showPage(`invite-${npcId}`, {
      text: `${nameOf(npcId)}: “${text}”`,
      options: isWilling
        ? [choose('Vamos!', DANCE, { way: PAIR, partner: npcId }), backOption('Daqui a pouco')]
        : [choose('Convidar outra pessoa', LIST_GUESTS), ...listWays(null), backOption('Tudo bem')],
    });
  };

  const start = ({ way, partner = null }) => {
    update(joinDance(state(), way, partner));
    showPage(way, {
      text: WAYS[way](partner),
      stage: dance.start({ way, partner, cast: listDancers() }),
      options: [choose('Descansar um pouco', REST), ...listWays(way)],
    });
  };

  const rest = () => {
    dance.stop();
    showPage('rest', {
      text: 'A respiração vira fumacinha no ar frio, e a música do vale volta devagar. Perto das lanternas há duas almofadas. A roda continua, com ou sem você, e guarda o seu lugar.',
      options: [leaveOption('Respirar'), backOption('Voltar para a roda')],
    });
  };

  return {
    open,
    perform(action) {
      switch (action.type) {
        case LIST_GUESTS:
          return listGuests();
        case INVITE:
          return invite(action.npcId);
        case DANCE:
          return start(action);
        case REST:
          return rest();
        default:
          return open();
      }
    },
  };
};
