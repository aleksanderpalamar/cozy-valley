import { TOOL_DURABILITY, LOW_RATIO, WORN_RATIO } from '../../domain/durabilityConfig.js';
import { ItemId } from '../../domain/items.js';
import { BAG_CAPACITIES, HEAVY_LOAD } from '../../domain/loadConfig.js';
import { NEED_LEVELS } from '../../domain/needsConfig.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

const GRAMS = 1_000;
const PERCENT = 100;
const [bagCapacity] = BAG_CAPACITIES;
const percent = (ratio) => `${ratio * PERCENT}%`;
const usesOf = (itemId) => TOOL_DURABILITY[itemId].max;

export const RESOURCES_BOOK = bookText({
  title: 'Carregar leve',
  description: 'Ferramentas, mochila, comida e descanso: cuidar do que cuida de você.',
  chapters: {
    'tools-and-load': chapterText(
      'Ferramentas e mochila',
      page(
        'Ferramenta boa fica bonita de tanto uso. O cabo escurece, a mão encontra o lugar.\n\nUse para o que ela foi feita, e ela dura mais.',
        { scene: SceneId.TOOLS, valley: `Usos de cada uma: enxada ${usesOf(ItemId.HOE)}, regador ${usesOf(ItemId.WATERING_CAN)}, machado ${usesOf(ItemId.AXE)}, picareta ${usesOf(ItemId.PICKAXE)}.` },
      ),
      page(
        'Olhe a barrinha antes de sair. Quem percebe cedo resolve com calma.\n\nQuando uma ferramenta acaba, não é falha sua. É trabalho terminado.',
        { scene: SceneId.TOOLS, valley: `Abaixo de ${percent(WORN_RATIO)} a barra fica listrada; com ${percent(LOW_RATIO)} ou menos, aparece “!”. Não há conserto: fabrique outra.`, life: 'De verdade, limpar, afiar e guardar no seco faz uma ferramenta durar anos.' },
      ),
      page(
        'Mochila cheia de “vai que eu preciso” pesa mais do que pedra.\n\nAntes de sair, tire uma coisa. Quase sempre dá certo.',
        { scene: SceneId.CHEST, valley: `A mochila aguenta ${bagCapacity / GRAMS} kg. A partir de ${(bagCapacity * HEAVY_LOAD) / GRAMS} kg, o passo começa a ficar mais lento.`, life: 'Para a mochila da escola, uma boa medida é até um décimo do seu peso.' },
      ),
      page(
        'Pegue da mata o que vai usar. Um arbusto que fica hoje é graveto, sombra e ninho amanhã.',
        { scene: SceneId.SPRING, valley: 'Gravetos, pedras soltas e fibras se colhem com a mão. Ninguém precisa de ferramenta para começar.' },
      ),
    ),
    'food-and-rest': chapterText(
      'Comer, beber, descansar',
      page(
        'Corpo não é ferramenta que se usa até quebrar. É companheiro de viagem.\n\nComa antes de a fome apertar e beba antes de a sede chegar.',
        { scene: SceneId.MEAL, valley: `Com saciedade e hidratação a partir de ${NEED_LEVELS.comfort}, o descanso rende mais. Se baixarem, o jogo só lembra você.` },
      ),
      page(
        'Água é a primeira ajuda para quase todo cansaço. Leve um cantil e ofereça um gole a quem encontrar.',
        { scene: SceneId.WATERING, valley: 'Poço, lagos, rio e a nascente da gruta servem para beber. A água do mar é salgada.', life: 'De verdade, água de rio, lago ou poço pode deixar a gente doente. Beba água tratada, filtrada ou fervida.' },
      ),
      page(
        'Parar não é o contrário de trabalhar. É a parte do trabalho em que o corpo entende o que fez.\n\nSe a terra pode descansar um inverno inteiro, você pode descansar uma tarde.',
        { scene: SceneId.NIGHT_REST, valley: 'Durma na cama ou coma algo para recuperar energia.', life: 'Crianças em idade escolar costumam precisar de 9 a 12 horas de sono por noite. E só coma cogumelos ou frutas do mato se uma pessoa adulta que entende do assunto disser que pode.' },
      ),
    ),
  },
});
