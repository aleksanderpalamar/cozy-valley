import { NpcId } from '../../npcs.js';
import { FactId } from '../factIds.js';
import { ChapterId, ChoiceId } from '../storyIds.js';
import { createChapters } from './createChapter.js';

const { chapter } = createChapters(NpcId.NILO);

export const NILO_STORY = Object.freeze([
  chapter({
    id: ChapterId.NILO_STREET,
    title: 'Uma rua em um verão',
    summary: 'Nilo ergueu uma rua inteira em um verão. Depois a derrubaram para fazer outra mais rápida.',
    pages: [
      'Antes de Alto-Lume eu construía na cidade. O mais rápido de todos! Levantei uma rua inteira num verão. Tenho até medalha, serve de peso de papel.',
      'Voltei lá um tempo depois, e tinham derrubado tudo para fazer outra rua, mais rápida ainda. Fiquei na calçada procurando a minha. Aqui eu levanto uma pedra por dia, e ela dá bom-dia no dia seguinte.',
    ],
  }),
  chapter({
    id: ChapterId.NILO_PLATES,
    title: 'Duzentos pratos limpos',
    summary: 'Nilo achou duzentos pratos lavados na praça e teve medo de perder a teoria do desastre.',
    when: { facts: [FactId.LAMPLESS_NIGHT] },
    pages: [
      'Cavei perto da base vazia e achei pratos. Duzentos! Empilhados, lavadinhos. Agora me diga: quem foge de um desastre lava a louça?',
      'Eu devia contar para a Celina. Mas aí ela ganha a discussão, e eu perco a minha teoria. Estamos juntos há sete anos, eu e a teoria. Ela não explica nada direito, mas faz companhia.',
    ],
  }),
  chapter({
    id: ChapterId.NILO_COLUMN,
    title: 'Falta uma',
    summary: 'Há dois anos falta uma única coluna, e Nilo arranja motivos para não terminá-la.',
    choiceId: ChoiceId.LAST_COLUMN,
    pages: [
      'Sabe quantas colunas faltam para a praça ficar pronta? Uma. Sabe há quanto tempo falta uma? Dois anos. Eu ponho a culpa na chuva, na argamassa, nas minhas costas…',
      'A verdade é que eu não sei o que um restaurador faz no dia seguinte. E aquela coluna caída tem musgo, tem um ninho, tem até um jeito de estar bem ali. Levanto ou deixo?',
    ],
  }),
  chapter({
    id: ChapterId.NILO_TURNIP,
    title: 'A sombra da coluna',
    summary: 'Nilo sentou para reclamar do seu avô e viu a sombra de uma coluna atravessar a praça.',
    when: { facts: [FactId.GRANDFATHER_WALKS] },
    pages: [
      'Seu avô vinha me ajudar e trabalhava meia hora. Depois sentava naquela pedra e descascava um nabo. Eu pensava: “que folgado!”',
      'Um dia sentei do lado para reclamar, e ele me passou metade do nabo. Ficamos vendo a sombra da coluna atravessar a praça inteira. Não catalogamos nada. É o único dia daquele ano que eu lembro do começo ao fim.',
    ],
  }),
]);
