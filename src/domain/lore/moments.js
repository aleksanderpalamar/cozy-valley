import { MomentId } from './storyIds.js';

const moment = (title, memory) => Object.freeze({ title, memory });

export const MOMENTS = Object.freeze({
  [MomentId.PORCH_DAWN]: moment(
    'Amanhecer na varanda',
    'O orvalho acendeu a fazenda inteira por um instante, e depois foi só manhã.',
  ),
  [MomentId.HEARTH_NIGHT]: moment(
    'Noite junto à lareira',
    'A lenha estalou três vezes. A casa respondeu com aquele silêncio de quem está bem.',
  ),
  [MomentId.ROAD_BENCH]: moment(
    'Pausa na estrada',
    'O caminho continuou no mesmo lugar enquanto você descansava. Não se ofendeu.',
  ),
  [MomentId.PLAZA_DUSK]: moment(
    'Fim de tarde na praça',
    'As lâmpadas acenderam uma por uma, e alguém riu dentro da cantina.',
  ),
  [MomentId.RUINS_NIGHT]: moment(
    'Noite em Alto-Lume',
    'Os vaga-lumes subiram e, por um segundo, pareceram uma fila de lanternas.',
  ),
  [MomentId.CAVE_STILLNESS]: moment(
    'Silêncio na gruta',
    'Três gotas, uma pausa, três gotas. Você parou de contar e continuou ouvindo.',
  ),
  [MomentId.BEACH_DUSK]: moment(
    'Pôr do sol na praia',
    'Era quase lilás, com um fio de laranja que não queria ir embora.',
  ),
});
