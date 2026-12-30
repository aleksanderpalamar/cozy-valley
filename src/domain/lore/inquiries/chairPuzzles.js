import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId } from '../../inquiry/inquiryIds.js';
import { need, puzzle } from './describeInquiry.js';

const { MIDWIFE_STONE, CHAIR_STONE, WOODWORKER_STONE, BIRTH_NOTEBOOK, FAREWELL_PAGE, BENTO_CHAIR, TICO_CHAIR, AMORA_CHAIR } = EvidenceId;
const NOTEBOOK_LEAD = 'Quem trabalha de noite costuma anotar antes de dormir. Na biblioteca, procure um caderno de capa mole perto dos livros da natureza.';
const PAGE_LEAD = 'Uma pasta da biblioteca não fecha direito. Procure perto das histórias.';
const MIDWIFE_LEAD = 'As cadeirinhas de graveto estão viradas para uma pedra. Leia a pedra.';

export const CHAIR_PUZZLES = Object.freeze({
  [PuzzleId.CHAIR_YEARS]: puzzle({
    family: PuzzleFamily.LOGIC,
    mechanic: Mechanic.ORDER,
    prompt: 'Em que ordem as coisas aconteceram?',
    needs: [
      need(MIDWIFE_LEAD, MIDWIFE_STONE),
      need(NOTEBOOK_LEAD, BIRTH_NOTEBOOK),
      need(PAGE_LEAD, FAREWELL_PAGE),
    ],
    pieces: {
      mail: 'O correio ganha uma cadeira só para o carteiro',
      doors: 'Uma cadeira vazia aparece em cada porta',
      arrive: 'Rosalina chega a Flora-Lume com 17 anos',
      triple: 'Três nascimentos na mesma noite',
      girl: 'Nasce uma menina na casa da panela',
    },
    size: 4,
    solutions: [['arrive', 'girl', 'triple', 'doors']],
    hints: [
      'As pedras e o caderno contam os anos do mesmo jeito: a partir da chegada.',
      'Uma das cinco frases é só palpite. Nenhum registro fala dela.',
      'O caderno tem dois anos seguidos. A folha solta vem por último.',
    ],
    miss: 'Algum ano ficou fora do lugar, ou entrou uma frase sem registro. Compare os números.',
    solved: 'Ano 1, Ano 40, Ano 41, Ano 44. A cadeira veio antes da despedida, e não por causa dela.',
  }),
  [PuzzleId.CHAIR_SOURCES]: puzzle({
    family: PuzzleFamily.INTERPRETATION,
    mechanic: Mechanic.MATCH,
    prompt: 'Como você ficou sabendo de cada coisa?',
    needs: [
      need('Um marceneiro também descansa no Alto da Saudade. A pedra dele fala de uma “primeira”.', WOODWORKER_STONE),
      need(NOTEBOOK_LEAD, BIRTH_NOTEBOOK),
      need('Na praça, quem vende tem uma explicação para tudo.', BENTO_CHAIR),
      need('Pergunte a quem anda de porta em porta hoje em dia.', TICO_CHAIR),
      need('Quem ainda põe a cadeira na porta aprendeu com alguém.', AMORA_CHAIR),
    ],
    slots: {
      first: 'A primeira cadeira é do Ano 41',
      night: 'Foram três nascimentos numa noite',
      buyer: 'A cadeira é para o freguês',
      walker: 'A cadeira é de quem vem andando',
    },
    pieces: {
      carved: 'Está gravado numa pedra',
      written: 'Foi escrito na época',
      heard: 'Passou de mãe para filha',
      guess: 'É palpite',
    },
    accepts: { first: ['carved'], night: ['written'], buyer: ['guess'], walker: ['heard'] },
    hints: [
      'Não se pergunta se a frase é bonita, e sim de onde ela veio.',
      'Uma pessoa admitiu que não tem prova. As outras três coisas têm um caminho.',
      'O caderno é da própria noite. A frase da Dona Amora veio da mãe dela.',
    ],
    miss: 'Uma dessas frases chegou até você por outro caminho. Releia as etiquetas das pistas.',
    solved: 'Uma está na pedra, uma no caderno, uma na família, e uma só no orgulho do Bento.',
  }),
  [PuzzleId.MIDWIFE_AGE]: puzzle({
    family: PuzzleFamily.MATH,
    mechanic: Mechanic.COUNT,
    prompt: 'Que idade tinha a Rosalina na noite dos três nascimentos?',
    needs: [need(MIDWIFE_LEAD, MIDWIFE_STONE), need(NOTEBOOK_LEAD, BIRTH_NOTEBOOK)],
    lowest: 48,
    highest: 64,
    accepts: [57],
    unit: 'anos',
    hints: [
      'A pedra diz a idade na chegada. O caderno diz o ano daquela noite.',
      'Do Ano 1 ao Ano 2 passa um ano só. Quantos passam até a noite do caderno?',
      'Some os anos que passaram à idade da chegada. Cuidado para não contar o Ano 1 duas vezes.',
    ],
    miss: 'Quase. Confira quantos anos cabem entre a chegada e aquela noite.',
    solved: 'Chegou com 17, e se passaram 40. Com 57 anos, ela atravessou a vila três vezes no escuro.',
  }),
  [PuzzleId.CHAIR_MEANING]: puzzle({
    family: PuzzleFamily.INTERPRETATION,
    mechanic: Mechanic.PICK,
    prompt: 'Para que servia a cadeira na porta? Escolha as duas razões que as pistas sustentam.',
    needs: [
      need('No Alto da Saudade há uma cadeira que ninguém consegue carregar.', CHAIR_STONE),
      need(PAGE_LEAD, FAREWELL_PAGE),
    ],
    after: [PuzzleId.CHAIR_YEARS, PuzzleId.CHAIR_SOURCES, PuzzleId.MIDWIFE_AGE],
    pieces: {
      sale: 'Para atrair freguês',
      rest: 'Primeiro, para a Rosalina descansar entre uma casa e outra',
      rule: 'Para cumprir uma regra escrita no mural',
      miss: 'Depois, para lembrar dela, sem ninguém ter combinado',
      mail: 'Para o carteiro separar as cartas',
    },
    size: 2,
    solutions: [['rest', 'miss']],
    hints: [
      'A cadeira teve dois começos: um no Ano 41, outro no Ano 44.',
      'Procure o que estava escrito na época. Deixe os palpites para depois.',
      'Numa razão havia uma pessoa cansada. Na outra, uma pessoa que fazia falta.',
    ],
    miss: 'Uma dessas razões não aparece em nenhum registro. Volte ao caderno e à folha solta.',
    solved: 'Uma cadeira para ela descansar. Depois, uma cadeira porque ela não vinha mais.',
  }),
});
