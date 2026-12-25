import { NpcId } from '../../npcs.js';
import { QuestId } from '../../questIds.js';
import { ChapterId, ChoiceId } from '../storyIds.js';
import { createChapters } from './createChapter.js';

const { chapter, aside } = createChapters(NpcId.CELINA);

export const CELINA_STORY = Object.freeze([
  chapter({
    id: ChapterId.CELINA_FIRST_FILE,
    title: 'Um verão de três caixas',
    summary: 'Celina veio passar um verão arrumando três caixas. Isso faz vinte e dois anos.',
    pages: [
      'Vim para Flora-Lume passar um verão. Eram três caixas de papéis para organizar, e depois eu voltaria. Isso faz vinte e dois anos. As caixas são quatrocentas.',
      'Não é queixa, é curiosidade. Eu anotei a data de tudo nesta vila, menos a do dia em que decidi ficar. Procurei. Talvez esse dia não exista.',
    ],
  }),
  chapter({
    id: ChapterId.CELINA_UNWRITTEN,
    title: 'História Completa do Vale',
    summary: 'Celina tem onze cadernos de notas para um livro que ainda não tem nenhuma página.',
    pages: [
      'Isto é confidencial. São as notas do meu livro, a “História Completa do Vale”. Onze cadernos de notas. Páginas do livro, propriamente ditas… nenhuma.',
      'Sempre falta uma fonte. Quando a encontro, ela abre três perguntas. Seu avô disse, certa vez, que eu estava esperando o vale terminar para poder começar. Passei uma semana ofendida. Depois anotei a frase.',
    ],
  }),
  chapter({
    id: ChapterId.CELINA_ERRATA,
    title: 'Errata',
    summary: 'Por um erro dela, uma família festejou na data errada, e foi a melhor festa de todas.',
    choiceId: ChoiceId.FIRST_PAGE,
    pages: [
      'Quando moça, publiquei uma data errada. Uma só. Por causa dela, uma família comemorou o aniversário da avó no dia errado. Eu soube e nunca mais publiquei nada.',
      'Anos depois, pedi desculpas à neta. Ela riu: “foi a melhor festa que a vovó teve”. Não sei em que gaveta se guarda uma resposta dessas. Diga-me: começo o livro assim mesmo, com o que falta?',
    ],
  }),
  chapter({
    id: ChapterId.CELINA_MINUTES,
    title: 'Cinco minutos',
    summary: 'Os “cinco minutos” da Celina são o jeito dela de não ler sozinha.',
    pages: [
      'A Jasmim pede cinco minutos depois que eu fecho. Eu concedo os cinco e apago a luz uma hora depois. Você deve achar que me falta um relógio.',
      'Tenho três. É que passei anos protegendo o silêncio desta sala e descobri, um pouco tarde, que gosto mais dele quando há outra pessoa virando as páginas.',
    ],
  }),
  aside({
    id: ChapterId.CELINA_PLATE,
    title: 'Entregar o prato do Nilo',
    summary: 'O prato do Nilo e uma lista da Celina contaram juntos o que nenhum dos dois sabia.',
    when: { active: [QuestId.VERSIONS] },
    choiceId: ChoiceId.RECORD_TITLE,
    pages: [
      'O Nilo mandou isto? Um prato embrulhado em jornal, com um bilhete: “eram duzentos, empilhados e lavados. Explique essa, se puder”. Hum. Insolente. E interessante.',
      'Duzentos… espere. Tenho uma folha solta, letra antiga: “o moinho traz as maçãs, os do poço trazem pão, acender todas as luzes”. Cataloguei como inventário, há dezenove anos. Não é um inventário. É um jantar.',
      'Então, naquela noite, eles não fugiram nem simplesmente se mudaram. Sentaram-se à mesa. A ficha precisa de um título, e pela primeira vez eu não quero decidir sozinha.',
    ],
  }),
]);
