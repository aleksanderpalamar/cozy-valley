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
  description: 'Ferramentas, materiais, cercas, baús, galpão e galinheiro.',
  chapters: {
    foundations: chapterText(
      'Fundamentos',
      page(
        'Antes de construir, decida para que a construção vai servir.\n\nUma cerca separa espaços, um baú guarda coisas, um galinheiro abriga galinhas. Sabendo o uso, fica mais fácil escolher o tamanho e o lugar.',
        { scene: SceneId.HAMMER },
      ),
      page(
        'Quase tudo o que se constrói usa material preparado antes. Estes são os principais e o que cada um pede:',
        {
          scene: SceneId.MATERIALS,
          valley: [RecipeId.PLANK, RecipeId.BRICK, RecipeId.ROPE, RecipeId.NAILS].map(describeRecipe).join('\n'),
          life: 'De verdade, madeira precisa secar por meses antes de virar tábua, e prego quase sempre é de aço. O vale simplifica.',
        },
      ),
      page(
        `Toda construção pede um martelo. Ele precisa estar na mochila, mas não é gasto como material.\n\nCada construção usa um pouquinho dele e da sua energia.`,
        { scene: SceneId.TOOLS, valley: `Martelo: ${ingredientsOf(RecipeId.HAMMER)}. Ele aguenta ${TOOL_DURABILITY[ItemId.HAMMER].max} construções.` },
      ),
      page(
        'Antes de levantar qualquer coisa, olhe o terreno. Tem planta ali? É passagem? A porta vai abrir para onde?\n\nMeça antes de começar. Assim você não precisa desmontar e refazer.',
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
        'A cerca marca onde termina a horta e começa o caminho. Também serve para separar um canto de descanso.\n\nComece por uma linha reta e depois faça os cantos.',
        { scene: SceneId.FENCE, valley: `Cada pedaço de cerca pede ${materialsOf(FENCE)} e ocupa um quadrado.` },
      ),
      page(
        'Se você fechar a cerca inteira sem deixar um portão, não consegue mais entrar nem sair.\n\nEscolha a passagem primeiro e cerque o resto em volta dela.',
        { scene: SceneId.GATE, valley: `Cada portão pede ${materialsOf(GATE)}. Você passa por ele sem precisar abrir.` },
      ),
      page(
        'Cerque com folga, para poder aumentar a horta depois. Um quadrado livre em volta da horta deixa espaço para andar com o regador.',
        { scene: SceneId.FENCED_ROWS, valley: 'Na fazenda, a horta não precisa de cerca para crescer. Ela é opcional.' },
      ),
      page(
        'Se a cerca ficou no lugar errado, desmonte e faça de novo.\n\nAs tábuas não se perdem. Elas podem ser usadas em um portão, um baú ou outra cerca.',
        { scene: SceneId.PLANKS, valley: 'Use o machado na cerca ou no portão. O material volta inteiro para a mochila.' },
      ),
    ),
    chests: chapterText(
      'Guardar bem',
      page(
        'Guarde cada coisa perto de onde ela é usada.\n\nPonha o baú perto do trabalho: sementes ao lado da horta, pedra ao lado da bancada.',
        { scene: SceneId.CHEST, valley: `Um baú pede ${materialsOf(CHEST)}.` },
      ),
      page(
        `Um baú tem ${STRUCTURES[CHEST].storageSlots} espaços e aguenta até ${STRUCTURES[CHEST].storageWeight / CAPACITY_UNIT} kg. Coisas iguais dividem o mesmo espaço; ferramentas, não.\n\nQuando a mochila pesar, deixe no baú o que não vai usar no dia.`,
        { scene: SceneId.CHEST, valley: 'Nada estraga dentro do baú, nem no verão.', life: 'Na cozinha de verdade, verduras, ovos e peixe estragam: guarde na geladeira.' },
      ),
      page(
        'De vez em quando, reveja o que está no baú. Venda ou dê o que você não usa, para liberar espaço.',
        { scene: SceneId.CHEST, valley: `Dá para ter até ${STRUCTURES[CHEST].limit} baús. Em Construir, “Mudar de lugar” leva o baú com tudo dentro.` },
      ),
    ),
    'shed-and-coop': chapterText(
      'Galpão e galinheiro',
      page(
        'Uma construção com porta pede planejamento. Conte os quadrados do chão, deixe a entrada livre e confira se dá para andar dela até a casa.',
        { scene: SceneId.SHED, valley: `Galpão: ${sizeOf(SHED)}. Galinheiro: ${sizeOf(COOP)}. A frente da porta precisa ficar livre.` },
      ),
      page(
        'O galpão serve para guardar e fabricar. Dentro dele há um baú grande e uma bancada.',
        { scene: SceneId.SHED, valley: `Pede ${materialsOf(SHED)}, mais ${STRUCTURES[SHED].coins} moedas. O baú dele tem ${STRUCTURES[SHED].storageSlots} espaços.` },
      ),
      page(
        'O galinheiro abriga as galinhas. Elas precisam de sombra, comida e pouco barulho, então escolha um lugar calmo.',
        { scene: SceneId.COOP, valley: `Pede ${materialsOf(COOP)}, mais ${STRUCTURES[COOP].coins} moedas. Abriga ${STRUCTURES[COOP].stalls} galinhas.` },
      ),
      page(
        'Você não precisa juntar tudo em um dia. Faça uma parte das tábuas hoje e outra amanhã.\n\nVá guardando no baú até completar o que a construção pede.',
        { scene: SceneId.MATERIALS, valley: `Erguer uma delas usa ${EFFORTS[Effort.RAISE].cost} de energia. Dá para mudar de lugar sem gastar nada.` },
      ),
    ),
    'stone-and-light': chapterText(
      'Pedra, luz e enfeite',
      page(
        'Um lampião na entrada ilumina o caminho de quem chega à noite. Ponha outros perto da horta e do galinheiro.',
        { scene: SceneId.STONE_GARDEN, valley: `Um lampião de ferro pede ${materialsOf(IRON_LAMP)}. Ele acende sozinho quando escurece.` },
      ),
      page(
        'Para montar um canteiro de cristais, junte pedras de alturas diferentes. Deixe as maiores atrás e um pouco de terra entre elas.',
        { scene: SceneId.STONE_GARDEN, valley: `Um canteiro de cristais pede ${materialsOf(CRYSTAL_BED)}.` },
      ),
      page(
        'O relógio de sol tem uma haste fixa. Conforme o sol se move no céu, a sombra dela muda de lugar e indica a hora.\n\nEm dia nublado não há sombra, e ele não funciona.',
        {
          scene: SceneId.CLOCK,
          valley: `Um relógio de sol pede ${materialsOf(SUNDIAL)}.`,
          life: 'No Brasil, abaixo da linha do Equador, a sombra do meio-dia quase sempre aponta para o sul.',
        },
      ),
      page(
        'Estes materiais vêm da gruta. Leve a picareta e deixe espaço na mochila, porque pedra pesa.',
        { scene: SceneId.TOOLS, valley: 'Para reconhecer ferro, quartzo e topázio, leia “Rochas, cristais e metais”, na estante de recursos.' },
      ),
    ),
    ...HOME_CHAPTERS,
  },
});
