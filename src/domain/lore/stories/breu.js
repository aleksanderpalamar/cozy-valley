import { NpcId } from '../../npcs.js';
import { QuestId } from '../../questIds.js';
import { FactId } from '../factIds.js';
import { ChapterId, ChoiceId } from '../storyIds.js';
import { createChapters } from './createChapter.js';

const { chapter, aside } = createChapters(NpcId.BREU);

export const BREU_STORY = Object.freeze([
  chapter({
    id: ChapterId.BREU_SHIFTS,
    title: 'O sino dos turnos',
    summary: 'Breu trabalhou vinte anos por turnos, até o dia em que nenhum sino tocou.',
    pages: [
      'Na mina onde eu trabalhei não tinha dia. Tinha turno. Tocava uma sineta, a gente começava. Tocava de novo, a gente parava. Vinte anos.',
      'Quando a mina fechou, fiquei sentado esperando a sineta. Muito tempo. Aí entendi que ninguém ia tocar… e escutei água pingando. Acho que ela sempre esteve lá.',
    ],
  }),
  chapter({
    id: ChapterId.BREU_MORNING,
    title: 'Convite para uma manhã',
    summary: 'Nilo convidou o Breu para ver o sol nascer, e ele teme pelas lâmpadas.',
    choiceId: ChoiceId.DAYLIGHT,
    pages: [
      'O Nilo me convidou para ver o sol nascer, lá nas ruínas. Eu nunca vi um. Ouvi falar bem.',
      'Gosto do escuro. Não é medo. …É um pouco medo. E se eu for, alguma lâmpada pode apagar sem mim. Ou pode não apagar. Não sei qual das duas me assusta mais. O que você acha?',
    ],
  }),
  chapter({
    id: ChapterId.BREU_STONES,
    title: 'Uma pedra por lua',
    summary: 'A nascente podia ser limpa em uma semana. Seu avô preferiu uma pedra por visita.',
    when: { facts: [FactId.DEW_SPRING, FactId.GRANDFATHER_LETTER] },
    pages: [
      'Ofereci ajuda ao seu avô, na nascente. Com a picareta, em uma semana estava limpa. Ele disse: “eu sei, Breu. Mas aí eu não venho mais”.',
      'Então era uma pedra por lua nova. Ele carregava, sentava e me contava o dia dele. Embaixo da última estava o badalo. Ele riu tanto que a gruta riu junto.',
    ],
  }),
  chapter({
    id: ChapterId.BREU_LAST_NAME,
    title: 'O último nome da parede',
    summary: 'O nome sem lanterna é Vésper, a sineira. Seu avô deixava uma flor embaixo dele.',
    when: { facts: [FactId.NAME_WALL, FactId.GRANDFATHER_WALKS] },
    facts: [FactId.LAST_NAME],
    pages: [
      'O último nome da parede quase não se lê. Eu li com o dedo: Vésper. Era quem tocava o sino. Ela conferiu todo mundo que passava, um por um. E aí… não sobrou ninguém para conferir ela.',
      'Seu avô deixava uma flor ali embaixo, toda vez. Quando secava, ele trocava. Nunca perguntei quem era. Ele também nunca escondeu. Um dia ele me disse que a resposta estava com o carteiro. Achei que era brincadeira.',
    ],
  }),
  aside({
    id: ChapterId.BREU_BOX,
    title: 'Entregar a caixinha do Bento',
    summary: 'Breu só pensava nos três dias em que o cristal apagou, nunca nas três noites em que brilhou.',
    when: { active: [QuestId.BOX] },
    pages: [
      'A caixinha. Vazia. …Ele guardou esse tempo todo?',
      '“Três noites boas”, a senhora disse? Eu só pensei nos três dias em que o cristal foi apagando. Não pensei que ele tinha acendido para alguém.',
      'Diga ao Bento que ele pode voltar aqui. Eu mostro onde pisar. E a caixinha fica comigo, com musgo dentro. Musgo não tem pressa de nada.',
    ],
  }),
]);
