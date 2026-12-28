import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { DEPTH_PUZZLES } from './depthPuzzles.js';
import { ending, inquiry } from './describeInquiry.js';

export const DEPTH_CASE = inquiry({
  title: 'A galeria que descansa',
  goal: 'Alguém cavou fundo na gruta, muito antes de todo mundo, e um dia parou. Por quê?',
  level: 'Para descer sem pressa',
  confidantId: NpcId.BREU,
  puzzles: DEPTH_PUZZLES,
  report: 'Você desceu até o fim. E subiu. A segunda parte é a que me interessa, {nome}. Senta. Eles pararam por quê?',
  epilogue:
    'Cada galeria nova baixava a água do vale. Treze pessoas colocaram uma pedra na roda, doze para parar e uma para seguir. Fecharam a última galeria juntas, com o ouro dentro, e a água achou o caminho de volta. O seu avô desceu três vezes para entender essa parte.',
  traceLabel: 'Degrau ao pé da laje',
  tracePlace: { regionId: RegionId.CAVE_ANCIENT, column: 32, row: 21 },
  endings: {
    rest: ending(
      'Deixar tudo como eles deixaram, e guardar a história com ele',
      'Então ficamos nós dois sabendo. Os treze, e nós dois. Eu passo lá de vez em quando e tiro o pó das picaretas. Não vou usar. É só para elas saberem que alguém viu.',
      'Ao pé da laje há um pano dobrado, limpo. Alguém anda tirando o pó daqui, sem mudar nada de lugar.',
    ),
    tell: ending(
      'Contar a história inteira na biblioteca, com a água e com as pedrinhas',
      'Inteira. Com a pedra escura também? …Bom. É a parte de que eu mais gosto. A pessoa não concordou e carregou as pedras maiores. Se escreverem alguma coisa, escrevam isso.',
      'Ao pé da laje, uma plaquinha de madeira: “Treze pessoas pararam aqui. Uma não concordou, e ajudou mesmo assim. A água do poço passa por baixo dos seus pés.”',
    ),
    hurry: ending(
      'Contar na praça que o ouro ainda está lá embaixo',
      'Contou do ouro. E da água? Não deu tempo. Entendo. Hoje desceram três pessoas com pressa. Uma quebrou um cristal pequeno. Não foi por mal. Eu varri.',
      'Ao pé da laje há marcas de botas, indo e voltando. Os pedacinhos de um cristal foram varridos para o canto, com cuidado.',
      {
        npcId: NpcId.BREU,
        label: 'Falar sobre a metade da história que ficou de fora',
        reply: 'Você voltou à praça e contou o resto. Da água, das pedrinhas. E ficaram quietos? Eu sei como é esse quieto. É gente pensando. Obrigado. Metade de uma história pesa mais do que ela inteira.',
      },
    ),
  },
});
