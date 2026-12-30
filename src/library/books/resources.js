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
  description: 'Como cuidar das ferramentas, da carga, da comida e do descanso.',
  chapters: {
    'tools-and-load': chapterText(
      'Ferramentas e mochila',
      page(
        'Cada ferramenta aguenta um número certo de usos.\n\nUse cada uma só para o que ela foi feita.',
        { scene: SceneId.TOOLS, valley: `Usos de cada uma: enxada ${usesOf(ItemId.HOE)}, regador ${usesOf(ItemId.WATERING_CAN)}, machado ${usesOf(ItemId.AXE)}, picareta ${usesOf(ItemId.PICKAXE)}.` },
      ),
      page(
        'Olhe a barrinha antes de sair. Se estiver no fim, leve o material para fazer outra.\n\nToda ferramenta acaba com o uso. É normal, e dá para fabricar uma nova.',
        { scene: SceneId.TOOLS, valley: `Abaixo de ${percent(WORN_RATIO)} a barra fica listrada; com ${percent(LOW_RATIO)} ou menos, aparece “!”. Não há conserto: fabrique outra.`, life: 'De verdade, limpar, afiar e guardar no seco faz uma ferramenta durar anos.' },
      ),
      page(
        'Mochila pesada deixa o passo mais lento.\n\nAntes de sair, tire o que você não vai usar hoje e guarde no baú.',
        { scene: SceneId.CHEST, valley: `A mochila aguenta ${bagCapacity / GRAMS} kg. A partir de ${(bagCapacity * HEAVY_LOAD) / GRAMS} kg, o passo começa a ficar mais lento.`, life: 'Para a mochila da escola, uma boa medida é até um décimo do seu peso.' },
      ),
      page(
        'Pegue da mata o que vai usar. O arbusto que fica dá mais gravetos depois e serve de abrigo para os passarinhos.',
        { scene: SceneId.SPRING, valley: 'Gravetos, pedras soltas e fibras se colhem com a mão. Ninguém precisa de ferramenta para começar.' },
      ),
    ),
    'food-and-rest': chapterText(
      'Comer, beber, descansar',
      page(
        'Trabalhar gasta energia, e a fome e a sede aumentam ao longo do dia.\n\nComa e beba antes de os níveis ficarem baixos.',
        { scene: SceneId.MEAL, valley: `Com saciedade e hidratação a partir de ${NEED_LEVELS.comfort}, o descanso rende mais. Se baixarem, o jogo só lembra você.` },
      ),
      page(
        'Beba água ao longo do dia, não só quando a sede for grande. Leve um cantil quando for para longe de casa.',
        { scene: SceneId.WATERING, valley: 'Poço, lagos, rio e a nascente da gruta servem para beber. A água do mar é salgada.', life: 'De verdade, água de rio, lago ou poço pode deixar a gente doente. Beba água tratada, filtrada ou fervida.' },
      ),
      page(
        'Descansar recupera a energia gasta no trabalho.\n\nPare antes de ficar sem energia nenhuma. Se ainda houver tarefa, ela pode esperar o dia seguinte.',
        { scene: SceneId.NIGHT_REST, valley: 'Durma na cama ou coma algo para recuperar energia.', life: 'Crianças em idade escolar costumam precisar de 9 a 12 horas de sono por noite. E só coma cogumelos ou frutas do mato se uma pessoa adulta que entende do assunto disser que pode.' },
      ),
    ),
  },
});
