import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { ending, inquiry } from './describeInquiry.js';
import { PATH_PUZZLES } from './pathPuzzles.js';

export const PATH_CASE = inquiry({
  title: 'O caminho debaixo das raízes',
  goal: 'Embaixo da mata há uma calçada, um fogão e uma roda de pedras. Quem passava por ali, e para quê?',
  level: 'Para ir aos poucos',
  confidantId: NpcId.NILO,
  puzzles: PATH_PUZZLES,
  report: 'Você está com terra no joelho e brilho no olho. Eu conheço essa combinação! Conte tudo, {nome}. E diga o que eu faço com a calçada: minha pá está aqui, e eu estou me segurando.',
  epilogue:
    'Antes de Alto-Lume, uma gente que hoje ninguém sabe nomear abriu um caminho com pousos. Parava, bebia água, assava pinhão e marcava as estações pela sombra. Depois o mato cresceu, sem pressa. Não há sinal de briga nem de fuga. Falta saber para onde foram.',
  traceLabel: 'Trecho de calçada',
  tracePlace: { regionId: RegionId.FOREST, column: 12, row: 18 },
  endings: {
    brush: ending(
      'Limpar um pedacinho e deixar as raízes onde estão',
      'Um pedacinho. Com escova. Sem pá! Ai, que difícil e que certo. A raiz também faz parte da obra agora: ela segura as pedras melhor do que eu seguraria.',
      'Um palmo de calçada está limpo, com as raízes em volta. Ao lado, uma escova de dentes muito gasta.',
    ),
    walk: ending(
      'Não mexer em nada e andar por cima, como antes',
      'Usar o caminho como caminho! Sete anos estudando pedra, e eu nunca tinha pensado em só andar nela. Vou amanhã. Vou descalço. Não conte para o Bento, que ele me vende meia.',
      'A calçada continua coberta. Em cima do musgo há marcas de pés descalços, com muita distância entre uma e outra.',
    ),
    dig: ending(
      'Abrir tudo para a vila poder ver',
      'Abri três metros. Ficou lindo. Aí choveu, a beirada cedeu e um xaxim tombou. Ele era mais velho do que eu. Fiquei ali, segurando a folha dele, feito quem pede desculpa num hospital.',
      'Um trecho aberto, com a terra solta nas beiradas. Alguém escorou um xaxim com três estacas.',
      {
        npcId: NpcId.NILO,
        label: 'Ajudar o Nilo a cobrir a calçada',
        reply: 'Pronto. Terra de volta, folha por cima. O xaxim soltou um broto enrolado, você viu? Escrevi no caderno: “três metros descobertos, dois arrependimentos, um xaxim em pé”. Está faltando um arrependimento. Deve ser o seu. Divido com gosto.',
      },
    ),
  },
});
