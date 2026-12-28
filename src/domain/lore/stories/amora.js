import { NpcId } from '../../npcs.js';
import { QuestId } from '../../questIds.js';
import { FactId } from '../factIds.js';
import { ChapterId, ChoiceId } from '../storyIds.js';
import { createChapters } from './createChapter.js';

const { chapter } = createChapters(NpcId.AMORA);

export const AMORA_STORY = Object.freeze([
  chapter({
    id: ChapterId.AMORA_STANDING,
    title: 'Comer em pé',
    summary: 'Dona Amora passou cinquenta anos comendo em pé, até a Jasmim puxar uma cadeira.',
    pages: [
      'Aprendi a cozinhar com a minha avó. Ela fazia comida para vinte e comia por último, em pé, do fundo da panela. Eu achava bonito. Faço igual há cinquenta anos.',
      'Outro dia a Jasmim puxou uma cadeira e falou: “senta, tia”. A sopa era a mesma. Sentada, ela tem gosto de outra coisa. Fiquei zangada de só descobrir agora, e depois repeti o prato.',
    ],
  }),
  chapter({
    id: ChapterId.AMORA_SUNDAYS,
    title: 'O convite de todo domingo',
    summary: 'Seu avô recusou anos de almoços de domingo, e Amora e Cora pararam de se convidar.',
    pages: [
      'Quando éramos novos, seu avô não parava. Eu o chamava para o almoço de domingo, e ele: “semana que vem, Amora, que hoje a terra está boa”. {Querida|Querido|Meu bem}, a terra estava sempre boa.',
      'Eu colocava o prato dele na mesa assim mesmo. Um dia cansei de guardar o prato limpo e parei de colocar. Disso eu me arrependo, sabe?',
      'E a boba aqui fez igual com a Cora. Mando sopa toda semana e não pergunto se ela quer vir. Ficou cada uma com a sua saudade: a dela na areia, a minha na panela.',
    ],
  }),
  chapter({
    id: ChapterId.AMORA_LAST_BOWL,
    title: 'A última tigela',
    summary: 'Amora viu seu avô cansado na última noite, pediu que ficasse, e ele subiu mesmo assim.',
    facts: [FactId.LAST_WALK],
    choiceId: ChoiceId.LAST_BOWL,
    pages: [
      'Na última noite, seu avô jantou aqui. Comeu devagar. Eu vi que ele estava cansado e disse: “hoje não, está frio”. Ele riu, calçou as botas e foi.',
      'Voltou de manhãzinha, deitou na cama dele e não acordou mais. Foi tranquilo, todo mundo me diz. Mas às vezes a panela ferve, eu fico olhando e penso: será que eu devia ter insistido?',
    ],
  }),
  chapter({
    id: ChapterId.AMORA_THIRD_PLATE,
    title: 'O terceiro prato',
    summary: 'O terceiro prato nunca foi fome: era o jeito de seu avô não ir embora.',
    when: { completed: [QuestId.TABLE] },
    facts: [FactId.THIRD_PLATE],
    pages: [
      'Vou contar um segredo de cozinheira: ninguém aguenta três pratos da minha sopa. Nem ele. O terceiro esfriava na mesa enquanto a gente conversava.',
      'Levei anos para entender. Ele não estava com fome, estava ficando. Quem passou metade da vida indo embora precisa de uma desculpa para ficar. A dele era sopa.',
    ],
  }),
  chapter({
    id: ChapterId.AMORA_FIRST_SUNDAY,
    title: 'O domingo em que ele veio',
    summary: 'Depois do Ano Seco, seu avô apareceu para almoçar com anos de atraso. Amora perdoou, mas levou um tempo.',
    when: { facts: [FactId.THREE_AGREEMENTS, FactId.DRY_YEAR] },
    facts: [FactId.FOURTH_AGREEMENT],
    pages: [
      'Um domingo, depois daquele ano sem água, ele bateu na porta. De banho tomado! Disse: “Amora, eu faltei a muitos almoços. Não tenho desculpa. Ainda tem prato?”',
      'Eu não perdoei na hora, não. Servi a sopa e fiquei quieta. Ele também. No outro domingo ele voltou. E no outro. Um dia procurei a zanga e só achei a colher.',
      'Foi aí que ele se enfiou embaixo da mesa, de canivete, e acrescentou um combinado: “Se falhar, volte.” Perdoar não apagou os domingos vazios, {querida|querido|meu bem}. Só abriu lugar para os outros.',
    ],
  }),
]);
