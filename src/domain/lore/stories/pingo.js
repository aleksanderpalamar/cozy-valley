import { NpcId } from '../../npcs.js';
import { ChapterId, ChoiceId } from '../storyIds.js';
import { createChapters } from './createChapter.js';

const { chapter } = createChapters(NpcId.PINGO);

export const PINGO_STORY = Object.freeze([
  chapter({
    id: ChapterId.PINGO_FIRST_SHELL,
    title: 'A concha número um',
    summary: 'O pai do Pingo prometeu voltar quando ele tivesse um monte de conchas.',
    pages: [
      'A número um é esta. Está meio quebrada, mas é a mais importante. Meu pai me deu antes de sair no barco. Ele disse: “quando você tiver um monte, eu já voltei”.',
      'Aí eu fiz um monte! Só que ninguém me explicou de que tamanho é um monte. Por isso eu conto.',
    ],
  }),
  chapter({
    id: ChapterId.PINGO_FATHER,
    title: 'O polvo Domingos',
    summary: 'O pai do Pingo escreveu: está bem e volta depois das chuvas.',
    pages: [
      'Chegou carta do meu pai! O Tico me entregou na praça e fez até uma reverência. No barco dele mora um polvo chamado Domingos, que sabe abrir pote!',
      'Ele volta depois das chuvas. Perguntei à vovó Cora quanto falta para depois das chuvas. Ela disse que chega sempre num dia em que a gente está distraído.',
    ],
  }),
  chapter({
    id: ChapterId.PINGO_CRAB,
    title: 'O caranguejo que dançou',
    summary: 'Pingo perdeu a dança de um caranguejo porque estava contando conchas.',
    choiceId: ChoiceId.SHELL_COUNT,
    pages: [
      'Já tenho duzentas e nove. Cansa, sabia? Ontem um caranguejo dançou na minha frente e eu nem vi direito, porque estava no cento e oitenta e um.',
      'Mas se eu parar de contar, o monte não cresce! E se meu pai estiver esperando o monte? O que eu faço?',
    ],
  }),
  chapter({
    id: ChapterId.PINGO_ECHO,
    title: 'Um mar pequeno',
    summary: 'Breu ouviu um mar inteiro numa concha, e Pingo aprendeu a escutar parado.',
    pages: [
      'Levei uma concha para o Breu escutar. Ele ficou quietinho um tempão! Depois disse que ali dentro tinha um mar pequeno, e que o mar estava com sono.',
      'Perguntei se morar no escuro é triste. Ele falou que não, e pediu para eu ouvir também. Eu nunca tinha ouvido uma concha até o fim. Ela não acaba!',
    ],
  }),
]);
