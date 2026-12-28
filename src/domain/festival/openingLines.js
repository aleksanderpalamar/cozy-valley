import { NpcId } from '../npcs.js';
import { FestivalId } from './festivalIds.js';

const told = (text) => Object.freeze({ speakerId: null, text });

const hostedBy = (hostId, { outdoors, indoors }) => {
  const script = ([scene, ...speech]) =>
    Object.freeze([told(scene), ...speech.map((text) => Object.freeze({ speakerId: hostId, text }))]);
  return Object.freeze({ hostId, outdoors: script(outdoors), indoors: script(indoors) });
};

export const OPENING_LINES = Object.freeze({
  [FestivalId.FIRST_FLOWERS]: hostedBy(NpcId.JASMIM, {
    outdoors: [
      'Os primeiros botões se abriram, e a vila inteira veio ver.',
      'Que bom ver você aqui! Os vasos estão cheios, a mesa está posta e ninguém tem pressa.',
      'Monte um arranjo, troque uma semente ou só fique olhando. Esta festa é de quem chega.',
    ],
    indoors: [
      'A chuva quis regar tudo de uma vez, e as flores entraram na cantina.',
      'Que bom ver você aqui! Lá fora molha, aqui dentro perfuma. A mesa já está posta.',
      'Monte um arranjo, troque uma semente ou só fique olhando. Esta festa é de quem chega.',
    ],
  }),
  [FestivalId.SUN_ARRIVAL]: hostedBy(NpcId.CORA, {
    outdoors: [
      'O sol chegou para ficar, e a areia guardou lugar para todo mundo.',
      'Escolha uma sombra e deixe os sapatos onde quiser. O mar já começou a música.',
      'Tem concha para o mosaico, coisa fresca na barraca e toalha para o pôr do sol. Fique o quanto quiser.',
    ],
    indoors: [
      'Choveu na praia, e o sol da festa veio morar na cantina por uma tarde.',
      'O mar está de mau humor. Acontece com todo mundo. Aqui dentro está seco e tem lugar.',
      'Trouxemos as conchas, as toalhas e as coisas frescas. Fique o quanto quiser.',
    ],
  }),
  [FestivalId.HARVEST]: hostedBy(NpcId.BENTO, {
    outdoors: [
      'O vale deu o que tinha de melhor, e a praça virou uma mesa só.',
      'Pode chegar! Hoje a balança está de folga. Eu também. Quase.',
      'Tem cesta para repartir e lugar na mesa para quem trouxe e para quem não trouxe. Colheita boa é a que dá para todos.',
    ],
    indoors: [
      'A chuva chegou junto com a colheita, e as cestas correram para a cantina.',
      'Pode chegar! Contei as abóboras na entrada. Entraram todas, só eu fiquei molhado.',
      'Tem cesta para repartir e lugar na mesa para quem trouxe e para quem não trouxe. Colheita boa é a que dá para todos.',
    ],
  }),
  [FestivalId.LIGHTS]: hostedBy(NpcId.JASMIM, {
    outdoors: [
      'Os dias ficaram curtos, e a vila respondeu acendendo uma luz de cada vez.',
      'Cada lanterna destas foi alguém daqui que pendurou. Olhe só como ficou!',
      'Tem caldo quente, roda em volta do fogo e um canto de silêncio para quem preferir. Venha do jeito que estiver.',
    ],
    indoors: [
      'O frio ficou do lado de fora, e as luzes vieram para perto do fogão.',
      'Cada lanterna destas foi alguém daqui que pendurou. Olhe só como ficou!',
      'Tem caldo quente, dança e um canto de silêncio para quem preferir. Venha do jeito que estiver.',
    ],
  }),
});
