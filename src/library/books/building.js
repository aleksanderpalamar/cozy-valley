import { EFFORTS, Effort } from '../../domain/staminaConfig.js';
import { ItemId } from '../../domain/items.js';
import { TOOL_DURABILITY } from '../../domain/durabilityConfig.js';
import { RecipeId } from '../../domain/recipes.js';
import { STRUCTURES, StructureKind } from '../../domain/structures.js';
import { SceneId } from '../art/sceneIds.js';
import { HOME_CHAPTERS } from './homeChapters.js';
import { bookText, chapterText, page } from '../page.js';
import { ingredientsOf, materialsOf, recipeOf } from '../valleyFacts.js';

const { FENCE, GATE, CHEST, SHED, COOP, IRON_LAMP, CRYSTAL_BED, SUNDIAL } = StructureKind;
const CAPACITY_UNIT = 1_000;
const sizeOf = (kind) => `${STRUCTURES[kind].width} por ${STRUCTURES[kind].depth} quadrados`;
const describeRecipe = (recipeId) => {
  const { ingredients, product } = recipeOf(recipeId);
  return `${ingredients} → ${product}`;
};

export const BUILDING_BOOK = bookText({
  title: 'Manual de quem constrói',
  description: 'Do primeiro prego ao galinheiro, um capítulo de cada vez.',
  chapters: {
    foundations: chapterText(
      'Fundamentos',
      page(
        'Construir começa antes do martelo. Começa com uma pergunta: para que serve?\n\nUma cerca protege, um baú guarda, um galinheiro abriga. Quando você sabe a resposta, o lugar certo quase se escolhe sozinho.',
        { scene: SceneId.HAMMER },
      ),
      page(
        'Todo material já foi outra coisa. Aprenda a transformar, e a fazenda inteira vira depósito.',
        {
          scene: SceneId.MATERIALS,
          valley: [RecipeId.PLANK, RecipeId.BRICK, RecipeId.ROPE, RecipeId.NAILS].map(describeRecipe).join('\n'),
          life: 'De verdade, madeira precisa secar por meses antes de virar tábua, e prego quase sempre é de aço. O vale simplifica.',
        },
      ),
      page(
        `O martelo é o braço direito de quem constrói. Ele precisa estar na mochila, mas não é gasto como material.\n\nCada construção usa um pouquinho dele e da sua energia.`,
        { scene: SceneId.TOOLS, valley: `Martelo: ${ingredientsOf(RecipeId.HAMMER)}. Ele aguenta ${TOOL_DURABILITY[ItemId.HAMMER].max} construções.` },
      ),
      page(
        'Antes de levantar qualquer coisa, olhe o terreno. Tem planta ali? É passagem? A porta vai abrir para onde?\n\nMedir duas vezes cansa menos do que construir duas vezes.',
        {
          scene: SceneId.FENCE,
          valley: 'A prévia fica verde onde dá para construir e vermelha onde não dá, com o motivo. O machado desmonta e devolve o material.',
          life: 'Fora do jogo, obra é trabalho de gente adulta, com óculos, luvas e cuidado.',
        },
      ),
    ),
    'fences-and-gates': chapterText(
      'Cercas e portões',
      page(
        'Uma cerca não precisa separar. Ela também desenha: aqui é horta, aqui é caminho, aqui é o canto de sentar.\n\nComece por uma linha reta. As curvas vêm depois.',
        { scene: SceneId.FENCE, valley: `Cada pedaço de cerca pede ${materialsOf(FENCE)} e ocupa um quadrado.` },
      ),
      page(
        'Cerca fechada sem portão é um quebra-cabeça para quem ficou dentro.\n\nEscolha a passagem primeiro e cerque o resto em volta dela.',
        { scene: SceneId.GATE, valley: `Cada portão pede ${materialsOf(GATE)}. Você passa por ele sem precisar abrir.` },
      ),
      page(
        'Cerque com folga. Plantas crescem, ideias também. Um quadrado livre em volta da horta deixa espaço para andar com o regador.',
        { scene: SceneId.FENCED_ROWS, valley: 'Na fazenda, a horta não precisa de cerca para crescer. Cerque porque gosta, não porque deve.' },
      ),
      page(
        'Mudou de ideia? Ótimo. Quem constrói também desfaz.\n\nUma tábua que já foi cerca pode ser portão, baú ou cerca de novo.',
        { scene: SceneId.PLANKS, valley: 'Use o machado na cerca ou no portão. O material volta inteiro para a mochila.' },
      ),
    ),
    chests: chapterText(
      'Guardar bem',
      page(
        'Guardar não é esconder. É deixar cada coisa onde a mão procura primeiro.\n\nPonha o baú perto do trabalho: sementes ao lado da horta, pedra ao lado da bancada.',
        { scene: SceneId.CHEST, valley: `Um baú pede ${materialsOf(CHEST)}.` },
      ),
      page(
        `Um baú tem ${STRUCTURES[CHEST].storageSlots} espaços e aguenta até ${STRUCTURES[CHEST].storageWeight / CAPACITY_UNIT} kg. Coisas iguais dividem o mesmo espaço; ferramentas, não.\n\nQuando a mochila pesar, é só passar por ele.`,
        { scene: SceneId.CHEST, valley: 'Nada estraga dentro do baú, nem no verão.', life: 'Na cozinha de verdade, verduras, ovos e peixe estragam: guarde na geladeira.' },
      ),
      page(
        'Um baú cheio demais também cansa. De vez em quando, abra a tampa e pergunte: vou usar, vou dar ou vou deixar ir?',
        { scene: SceneId.CHEST, valley: `Dá para ter até ${STRUCTURES[CHEST].limit} baús. Em Construir, “Mudar de lugar” leva o baú com tudo dentro.` },
      ),
    ),
    'shed-and-coop': chapterText(
      'Galpão e galinheiro',
      page(
        'Uma construção com porta pede planejamento. Conte os quadrados do chão, deixe a entrada livre e imagine o caminho até a casa.',
        { scene: SceneId.SHED, valley: `Galpão: ${sizeOf(SHED)}. Galinheiro: ${sizeOf(COOP)}. A frente da porta precisa ficar livre.` },
      ),
      page(
        'O galpão é a sala da bagunça organizada: tem um baú grande e uma bancada lá dentro.',
        { scene: SceneId.SHED, valley: `Pede ${materialsOf(SHED)}, mais ${STRUCTURES[SHED].coins} moedas. O baú dele tem ${STRUCTURES[SHED].storageSlots} espaços.` },
      ),
      page(
        'O galinheiro é casa, não depósito. Quem mora ali precisa de sombra, comida e sossego.',
        { scene: SceneId.COOP, valley: `Pede ${materialsOf(COOP)}, mais ${STRUCTURES[COOP].coins} moedas. Abriga ${STRUCTURES[COOP].stalls} galinhas.` },
      ),
      page(
        'Você não precisa juntar tudo em um dia. Uma pilha de tábuas hoje, outra amanhã.\n\nToda construção grande é feita de tarefas pequenas.',
        { scene: SceneId.MATERIALS, valley: `Erguer uma delas usa ${EFFORTS[Effort.RAISE].cost} de energia. Dá para mudar de lugar sem gastar nada.` },
      ),
    ),
    'stone-and-light': chapterText(
      'Pedra, luz e enfeite',
      page(
        'Nem tudo o que se constrói precisa ser útil o dia inteiro. Uma luz na entrada diz: pode vir, tem gente.',
        { scene: SceneId.STONE_GARDEN, valley: `Um lampião de ferro pede ${materialsOf(IRON_LAMP)}. Ele acende sozinho quando escurece.` },
      ),
      page(
        'Cristal gosta de companhia. Junte pedras de alturas diferentes e deixe um espacinho para a terra respirar.',
        { scene: SceneId.STONE_GARDEN, valley: `Um canteiro de cristais pede ${materialsOf(CRYSTAL_BED)}.` },
      ),
      page(
        'O relógio de sol é um ponteiro parado. Quem anda é a sombra.\n\nEm dia nublado ele não diz nada, e ninguém reclama.',
        {
          scene: SceneId.CLOCK,
          valley: `Um relógio de sol pede ${materialsOf(SUNDIAL)}.`,
          life: 'No Brasil, abaixo da linha do Equador, a sombra do meio-dia quase sempre aponta para o sul.',
        },
      ),
      page(
        'Estes materiais vêm da gruta. Leve a picareta, uma mochila leve e nenhuma pressa.',
        { scene: SceneId.TOOLS, valley: 'Para reconhecer ferro, quartzo e topázio, leia “O que a pedra conta”, na estante de recursos.' },
      ),
    ),
    ...HOME_CHAPTERS,
  },
});
