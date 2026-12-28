import { NpcId } from '../../npcs.js';
import { QuestId } from '../../questIds.js';
import { FactId } from '../factIds.js';
import { ChapterId, ChoiceId } from '../storyIds.js';
import { createChapters } from './createChapter.js';

const { chapter } = createChapters(NpcId.TICO);

export const TICO_STORY = Object.freeze([
  chapter({
    id: ChapterId.TICO_BLANK_MAP,
    title: 'O mapa do “em breve”',
    summary: 'Há seis anos o norte do mapa do Tico diz “em breve”.',
    pages: [
      'Meu mapa tem tudo! A vila, a estrada, todos os quintais e onde a Dona Amora esconde os bolinhos. E no norte, depois da mata, está escrito “em breve”.',
      'Escrevi isso faz seis anos. O papel já ficou amarelo em volta. Só o “em breve” continua novinho.',
    ],
  }),
  chapter({
    id: ChapterId.TICO_POSTCARDS,
    title: 'Viagens de carimbo',
    summary: 'A mãe do Tico viaja pelas estradas longas, e ele conhece o mundo pelos cartões dela.',
    pages: [
      'A minha mãe é a carteira das estradas longas. De cada lugar ela manda um cartão, e eu colo na parede. Quando era pequeno, eu dizia: “quando crescer, eu vou”.',
      'Aí eu cresci! Bom, parei de crescer. E percebi que conheço o mundo inteiro pelo carimbo. O Pingo mora na praia, que é logo ali, e eu nunca passei da última placa. Entrego tudo para ele na praça.',
    ],
  }),
  chapter({
    id: ChapterId.TICO_FIVE_STEPS,
    title: 'Cinco passos de luz',
    summary: 'A lanterna do Tico ilumina cinco passos, e ele quer saber se isso basta para começar.',
    when: { completed: [QuestId.LANTERN] },
    choiceId: ChoiceId.FIRST_STEP,
    pages: [
      'Fiz a conta. A lanterna ilumina cinco passos, e a trilha tem mais de dois mil. Preciso de uma lanterna melhor. Ou de um mapa melhor. Ou de um Tico melhor!',
      'Só que ontem eu dei um passo, e a luz veio junto. Continuou mostrando cinco. Isso está me tirando o sono! E aí, eu vou ou espero ficar pronto?',
    ],
  }),
  chapter({
    id: ChapterId.TICO_LETTER,
    title: 'A carta que esperou',
    summary: 'Seu avô deixou uma carta com o Tico, para quando você perguntasse pelo nome Vésper.',
    when: { facts: [FactId.GRANDFATHER_LETTER, FactId.LAST_NAME] },
    facts: [FactId.FARM_ROOTS],
    pages: [
      'Agora é sério, até tirei o chapéu. Seu avô deixou uma carta comigo e disse: “não entregue logo na chegada. Espere até a pergunta certa: quem foi Vésper”. Eu não sabia quem era. Você perguntou.',
      '“Vésper era a minha avó. Ela tocou o sino pela última vez, viu todos partirem e desceu sozinha, seguindo a água. Onde a água saía da terra, ela fez uma casa. É a nossa.”',
      '“Todo fim de tarde ela largava o serviço e sentava na varanda. Eu perguntava o que estava esperando. ‘Nada’, ela dizia. ‘Já chegou.’ Levei cinquenta anos para entender. Então não se preocupe, você não veio tarde. — Vovô”',
    ],
  }),
]);
