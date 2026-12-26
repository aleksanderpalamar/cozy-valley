import { ItemId } from '../../domain/items.js';
import { SPECIES, SpeciesId } from '../../domain/livestock.js';
import { MOISTURE_MS } from '../../domain/plots.js';
import { RecipeId } from '../../domain/recipes.js';
import { STRUCTURES } from '../../domain/structures.js';
import { WATERING_CAN_CAPACITY } from '../../domain/wateringCan.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';
import {
  listGrowingTimes,
  listPlantingSeasons,
  listSleepers,
  recipeOf,
} from '../valleyFacts.js';
import { countOf, hoursOf } from '../wording.js';

const hen = SPECIES[SpeciesId.HEN];
const coop = STRUCTURES[hen.home];
const feed = recipeOf(RecipeId.FEED);

export const SOIL_BOOK = bookText({
  title: 'Terra nas mãos',
  description: 'Solo, água e paciência: como uma semente vira almoço.',
  chapters: {
    'soil-and-water': chapterText(
      'Solo e água',
      page(
        'Terra dura não deixa raiz passar. Arar é abrir espaço para o ar, a água e a raiz entrarem.\n\nPegue um punhado. Terra boa se esfarela e cheira a chuva.',
        { scene: SceneId.SOIL, valley: 'Use a enxada na grama livre da fazenda. Depois escolha a semente e plante.' },
      ),
      page(
        'A planta bebe pela raiz, então regue a terra, não as folhas.\n\nTerra escura está molhada. Quando ela clarear, é hora de voltar.',
        { scene: SceneId.WATERING, valley: `Uma rega dura ${hoursOf(MOISTURE_MS)}, e a planta só cresce com a terra molhada. O regador leva água para ${WATERING_CAN_CAPACITY} regas.` },
      ),
      page(
        'Se um dia você não puder regar, tudo bem. A planta espera. Ela sabe que a chuva também trabalha aqui.',
        { scene: SceneId.RAIN_LAKE, valley: 'No vale, planta sem água para de crescer, mas não morre.', life: 'De verdade, planta sem água murcha e pode morrer. Água demais também faz mal: a raiz precisa de ar.' },
      ),
      page(
        'Terra sem cuidado volta a ser mato. Não é castigo, é a natureza ocupando o lugar que sobrou.\n\nEscolha o tamanho de horta que cabe no seu dia.',
        { scene: SceneId.GROWTH, valley: 'Arar, regar, plantar ou limpar já conta como cuidado.' },
      ),
    ),
    'planting-seasons': chapterText(
      'Tempo de plantar, tempo de colher',
      page(
        `Cada planta tem a sua pressa. Este é o tempo de terra molhada que cada uma pede no vale:\n\n${listGrowingTimes()}`,
        { scene: SceneId.GROWTH, life: 'De verdade, um rabanete leva cerca de um mês, e uma abóbora, três ou quatro. No vale o tempo anda ligeiro.' },
      ),
      page(
        `Plante na época certa e a terra ajuda. No vale, a melhor época é:\n\n${listPlantingSeasons()}`,
        { scene: SceneId.FOUR_TREES, valley: 'O Almanaque, na mochila, mostra a previsão de colheita do dia.', life: 'Fora do jogo, a época depende do clima da sua região. Pergunte a quem planta por perto.' },
      ),
      page(
        `Algumas plantas dormem quando o tempo não é o delas: ${listSleepers()}.\n\nDormir não é desistir. Elas acordam na estação seguinte, do ponto em que pararam.`,
        { scene: SceneId.WINTER },
      ),
      page(
        'Colher é a parte curta. Repare no que veio antes: abrir, plantar, molhar, esperar.\n\nGuarde um pouco, use um pouco, divida um pouco.',
        { scene: SceneId.HARVEST, valley: 'Com a planta madura, use qualquer item nela para colher.' },
      ),
    ),
  },
});

export const ANIMALS_BOOK = bookText({
  title: 'Boa vizinhança com galinhas',
  description: 'O que elas comem, onde dormem e por que cada uma tem opinião.',
  chapters: {
    hens: chapterText(
      'Dona do terreiro',
      page(
        'Uma galinha repara em tudo: quem chega, quem corre, quem trouxe comida.\n\nAproxime-se devagar. Confiança se junta grão por grão.',
        { scene: SceneId.HENS },
      ),
      page(
        'Antes da galinha vem a casa. Um galinheiro seco e fechado à noite vale mais do que qualquer enfeite.',
        { scene: SceneId.COOP, valley: `Cada galinheiro abriga ${coop.stalls} galinhas. O Bento vende cada uma por ${hen.price} moedas, quando há lugar para ela.` },
      ),
      page(
        'Comedouro cheio, galinha tranquila. Encha de uma vez e ganhe o resto da manhã.',
        {
          scene: SceneId.HENS,
          valley: `${feed.ingredients} → ${feed.product}. O comedouro aguenta ${countOf(ItemId.FEED, coop.troughSize)}. Alimentada, ela bota um ovo em ${hoursOf(hen.productMs)}.`,
          life: 'Galinha de verdade precisa de milho, farelo, verduras e água limpa, e bota no máximo cerca de um ovo por dia.',
        },
      ),
      page(
        'Esqueceu a ração? Ela reclama, você pede desculpa, e as duas partes seguem em frente.\n\nCuidar de um bicho é aparecer de novo.',
        { scene: SceneId.HENS, valley: 'No vale, sem ração ela só espera: não adoece nem vai embora.', life: 'De verdade, bicho depende de cuidado todos os dias. Antes de ter um, combine com a família quem cuida.' },
      ),
    ),
  },
});
