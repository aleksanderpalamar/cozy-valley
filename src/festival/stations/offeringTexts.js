import {
  listPlantableSeeds,
  listShareable,
  plantInBed,
  shareFood,
} from '../../domain/festival/contributions.js';
import { ActivityId } from '../../domain/festival/festivalIds.js';
import { describeGains } from '../../eating/describeMeal.js';

const tellGains = (gains) => {
  const told = describeGains(gains);
  return told === '' ? '' : `\n\n${told}.`;
};

const offering = (details) => Object.freeze(details);

export const OFFERINGS = Object.freeze({
  [ActivityId.COMMUNITY_BED]: offering({
    title: 'Canteiro de todos',
    list: listPlantableSeeds,
    give: plantInBed,
    introduction:
      'O canteiro do meio não tem dono. Cada pessoa põe uma muda, e no fim do dia ninguém lembra qual é a sua.\n\nHá mudas da vila em uma caixa. Se quiser, também dá para plantar uma semente da mochila.',
    verb: 'Plantar',
    help: 'Plantar uma muda da caixa',
    confirm: (name) => `Uma unidade de ${name} sai da sua mochila e fica no canteiro da vila. Plantar aqui?`,
    given: (name) => `${name}: você abriu a cova com dois dedos e cobriu com a palma. A terra ficou com a marca da sua mão por um minuto inteiro.`,
    helped: () =>
      'A muda da caixa era pequena e meio torta. Alguém segurou, você apertou a terra em volta, e ela ficou de pé.',
    done: 'O canteiro está cheio. A sua muda está ali, em algum lugar entre as outras.',
  }),
  [ActivityId.SHARED_TABLE]: offering({
    title: 'Mesa comprida',
    list: listShareable,
    give: shareFood,
    introduction:
      'A mesa tem de tudo um pouco, e cada prato chegou por um caminho. Dona Amora diz que mesa boa é mesa comprida: senta lado a lado quem ainda não se conhece.\n\nDá para trazer algo da mochila ou ajudar a pôr os pratos. O lugar à mesa é o mesmo.',
    verb: 'Repartir',
    help: 'Ajudar a pôr a mesa',
    confirm: (name) => `Uma unidade de ${name} sai da sua mochila e vai para a mesa. Repartir com todo mundo?`,
    given: (name, gains) => `${name}: o prato deu a volta e voltou vazio. No lugar dele veio um pouco de cada coisa, e uma história do ano em que choveu dentro do bolo.${tellGains(gains)}`,
    helped: (gains) => `Pratos, colheres, jarra. Quando você foi procurar onde sentar, já tinha um lugar guardado e um prato cheio.${tellGains(gains)}`,
    done: 'Seu lugar na mesa continua guardado. Alguém dobrou o guardanapo em forma de barco. Ou de chapéu. Ninguém concorda.',
  }),
});
